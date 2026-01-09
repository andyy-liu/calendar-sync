import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClient | undefined
}

// Prisma 7 requires either an adapter or accelerateUrl
const createPrismaClient = () => {
    if (process.env.DATABASE_URL) {
        const pool = new Pool({
            connectionString: process.env.DATABASE_URL,
            ssl: {
                rejectUnauthorized: false
            }
        })
        const adapter = new PrismaPg(pool)
        return new PrismaClient({ adapter })
    }
    // For build time without DATABASE_URL, use a placeholder
    const pool = new Pool({
        connectionString: 'postgresql://placeholder:placeholder@localhost:5432/placeholder',
        max: 1
    })
    const adapter = new PrismaPg(pool)
    return new PrismaClient({ adapter })
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
