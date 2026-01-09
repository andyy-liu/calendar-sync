'use server'

import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { GroupWithMembers } from '@/types'
import { revalidatePath } from 'next/cache'

/**
 * Create a new group
 */
export async function createGroup(name: string) {
    const session = await auth()

    if (!session?.user?.id) {
        throw new Error('Unauthorized')
    }

    const group = await prisma.group.create({
        data: {
            name,
            createdBy: session.user.id,
            members: {
                create: {
                    userId: session.user.id,
                },
            },
        },
        include: {
            members: {
                include: {
                    user: true,
                },
            },
        },
    })

    revalidatePath('/dashboard')
    return group
}

/**
 * Get all groups for the current user
 */
export async function getUserGroups(): Promise<GroupWithMembers[]> {
    const session = await auth()

    if (!session?.user?.id) {
        return []
    }

    const groups = await prisma.group.findMany({
        where: {
            members: {
                some: {
                    userId: session.user.id,
                },
            },
        },
        include: {
            members: {
                include: {
                    user: true,
                },
            },
        },
        orderBy: {
            createdAt: 'desc',
        },
    })

    return groups
}

/**
 * Get a specific group by ID
 */
export async function getGroupById(groupId: string): Promise<GroupWithMembers | null> {
    const session = await auth()

    if (!session?.user?.id) {
        return null
    }

    const group = await prisma.group.findFirst({
        where: {
            id: groupId,
            members: {
                some: {
                    userId: session.user.id,
                },
            },
        },
        include: {
            members: {
                include: {
                    user: true,
                },
            },
        },
    })

    return group
}

/**
 * Join a group
 */
export async function joinGroup(groupId: string) {
    const session = await auth()

    if (!session?.user?.id) {
        throw new Error('Unauthorized')
    }

    // Check if already a member
    const existingMember = await prisma.groupMember.findUnique({
        where: {
            userId_groupId: {
                userId: session.user.id,
                groupId,
            },
        },
    })

    if (existingMember) {
        return { success: true, message: 'Already a member' }
    }

    await prisma.groupMember.create({
        data: {
            userId: session.user.id,
            groupId,
        },
    })

    revalidatePath(`/groups/${groupId}`)
    revalidatePath('/dashboard')

    return { success: true, message: 'Joined group successfully' }
}
