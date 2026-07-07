require("dotenv").config();
const bcrypt = require("bcryptjs");
const prisma = require("./prisma");
const { ALL_PERMISSIONS } = require("./permissions");

async function main() {
  const adminRole = await prisma.role.upsert({
    where: { name: "Admin" },
    update: { permissions: ALL_PERMISSIONS, isSystem: true },
    create: { name: "Admin", permissions: ALL_PERMISSIONS, isSystem: true },
  });

  await prisma.role.upsert({
    where: { name: "Member" },
    update: {},
    create: { name: "Member", permissions: ["create_issue", "comment"] },
  });

  const email = (process.env.SEED_ADMIN_EMAIL || "admin@example.com").toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD || "ChangeMe123!";
  const name = process.env.SEED_ADMIN_NAME || "Admin";

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Admin account already exists: ${email}`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.create({
    data: {
      email,
      name,
      passwordHash,
      roles: { create: { roleId: adminRole.id } },
    },
  });

  console.log("Admin account created:");
  console.log(`  email:    ${email}`);
  console.log(`  password: ${password}`);
  console.log("Log in and change this password right away.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
