export const ADMIN_USERS_PAGE_SIZE = 20;

export type AdminUserListRecord = {
  id: string;
  email: string | null;
  fullName: string;
};

export function sortAdminUsers(users: AdminUserListRecord[]) {
  return [...users].sort((a, b) => {
    const aName = a.fullName.trim().toLocaleLowerCase();
    const bName = b.fullName.trim().toLocaleLowerCase();
    return (
      (aName || a.email || "").localeCompare(bName || b.email || "") ||
      (a.email ?? "").localeCompare(b.email ?? "") ||
      a.id.localeCompare(b.id)
    );
  });
}

export function filterAndPaginateAdminUsers(
  users: AdminUserListRecord[],
  page: number,
  search: string,
) {
  const term = search.trim().toLocaleLowerCase();
  const filtered = sortAdminUsers(users).filter(
    (user) =>
      !term ||
      user.fullName.toLocaleLowerCase().includes(term) ||
      (user.email ?? "").toLocaleLowerCase().includes(term),
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / ADMIN_USERS_PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, page), pageCount);
  return {
    users: filtered.slice(
      (currentPage - 1) * ADMIN_USERS_PAGE_SIZE,
      currentPage * ADMIN_USERS_PAGE_SIZE,
    ),
    total: filtered.length,
    page: currentPage,
    pageCount,
  };
}
