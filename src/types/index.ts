export interface GroupWithMembers {
    id: string
    name: string
    createdBy: string
    createdAt: Date
    members: {
        id: string
        userId: string
        joinedAt: Date
        user: {
            id: string
            name: string | null
            email: string
            image: string | null
        }
    }[]
}
