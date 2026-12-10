db.roles.updateOne(
  { name: "admin" },
  { $set: { name: "admin", permissions: ["user.read", "user.create", "user.update", "user.delete", "role.manage"] } },
  { upsert: true }
);

const adminRole = db.roles.findOne({ name: "admin" });

const result = db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { roles: [adminRole._id] } }
);

print("Modified count:", result.modifiedCount);
print("Admin Role ID:", adminRole._id);
