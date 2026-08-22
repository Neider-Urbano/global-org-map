import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import type { Role } from "@/generated/prisma/client";

export const userRepository = {
  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatar: true,
        createdAt: true,
      },
    });
  },

  async create(data: {
    name: string;
    email: string;
    password: string;
    role?: Role;
  }) {
    return prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: await hashPassword(data.password),
        role: data.role ?? "ADMIN",
      },
    });
  },
};
