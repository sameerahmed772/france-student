import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Message = Database["public"]["Tables"]["marketplace_messages"]["Row"];

export function useRealtimeMessages(listingId: string | null, userId: string | null) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const fetchMessages = useCallback(async () => {
    if (!listingId || !userId) return;
    setLoading(true);
    const { data } = await supabase
      .from("marketplace_messages")
      .select("*")
      .eq("listing_id", listingId)
      .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
      .order("created_at", { ascending: true });
    setMessages((data as Message[]) ?? []);
    setLoading(false);
  }, [listingId, userId]);

  useEffect(() => {
    if (!listingId || !userId) {
      setMessages([]);
      return;
    }

    void fetchMessages();

    // Subscribe to real-time changes
    const channel = supabase
      .channel(`messages:${listingId}:${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "marketplace_messages",
          filter: `listing_id=eq.${listingId}`,
        },
        (payload) => {
          const newMessage = payload.new as Message;
          // Only add if relevant to this user
          if (newMessage.sender_id === userId || newMessage.recipient_id === userId) {
            setMessages((prev) => {
              // Deduplicate (optimistic inserts may already exist)
              if (prev.some((m) => m.id === newMessage.id)) return prev;
              return [...prev, newMessage];
            });
          }
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "marketplace_messages",
          filter: `listing_id=eq.${listingId}`,
        },
        (payload) => {
          const updated = payload.new as Message;
          setMessages((prev) =>
            prev.map((m) => (m.id === updated.id ? updated : m)),
          );
        },
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      void supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [listingId, userId, fetchMessages]);

  /** Optimistic send: add to local state immediately, then insert into DB. */
  const sendMessage = useCallback(
    async (body: string, recipientId: string) => {
      if (!listingId || !userId) return { error: "Not ready" };

      // Optimistic local insert
      const optimisticId = crypto.randomUUID();
      const optimisticMessage: Message = {
        id: optimisticId,
        created_at: new Date().toISOString(),
        listing_id: listingId,
        sender_id: userId,
        recipient_id: recipientId,
        body,
        read_at: null,
        hidden: false,
      };

      setMessages((prev) => [...prev, optimisticMessage]);

      const { error } = await supabase.from("marketplace_messages").insert({
        listing_id: listingId,
        sender_id: userId,
        recipient_id: recipientId,
        body,
      });

      if (error) {
        // Remove optimistic message on failure
        setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
        return { error: error.message };
      }

      return { error: null };
    },
    [listingId, userId],
  );

  /** Mark a message as read. */
  const markRead = useCallback(async (messageId: string) => {
    await supabase
      .from("marketplace_messages")
      .update({ read_at: new Date().toISOString() })
      .eq("id", messageId);
  }, []);

  return { messages, loading, sendMessage, markRead, refetch: fetchMessages };
}
