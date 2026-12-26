export function publicUser(username) {
  return {
    username,
    deleted: { $ne: true },
    suspended: { $ne: true },
    isPrivate: { $ne: true },
    private: { $ne: true },
    public: { $ne: false },
    status: { $nin: ["deleted", "suspended", "banned", "private"] },
  };
}
