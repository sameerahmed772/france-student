import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useRealtimeMessages(listingId: string, userId?: string) {
  const queryClient = useQueryClient();
  const queryKey = ["marketplace_messages", listingId, userId];

  const { data: messages, isLoading: loading } = useQuery({
    queryKey,
    queryFn: async () => {
      if (!userId) return [];
      const { data, error } = await supabase
        .from("marketplace_messages")
        .select("*")
        .eq("listing_id", listingId)
        .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });

  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel(`listing_messages_${listingId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "marketplace_messages",
          filter: `listing_id=eq.${listingId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "marketplace_messages",
          filter: `listing_id=eq.${listingId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [listingId, userId, queryClient]);

  const sendMessage = async (body: string, recipientId: string) => {
    if (!userId) return { error: "Not authenticated" };
    const { error } = await supabase.from("marketplace_messages").insert({
      listing_id: listingId,
      sender_id: userId,
      recipient_id: recipientId,
      body,
    });
    if (error) return { error: error.message };
    return { error: null };
  };

  const markRead = async (messageId: string) => {
    const { error } = await supabase
      .from("marketplace_messages")
      .update({ read_at: new Date().toISOString() })
      .eq("id", messageId);
    if (error) return { error: error.message };
    return { error: null };
  };

  return { 
    messages: messages || [], 
    loading, 
    sendMessage, 
    markRead 
  };
}
