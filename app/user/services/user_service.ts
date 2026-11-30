import User from '#user/models/user'
import type { BlockUserAccount, ChangeUserPassword, ChangeUserRole, CreateUser, QueryParamsUser } from '#user/types/index'

export default class UserService {
  static async getUsers(filters?: QueryParamsUser) {
    const users = await User.query()
      .withScopes((scopes) => {
        if (Boolean(filters?.active)) scopes.byActive()
        if (Boolean(filters?.cleanUser)) scopes.cleanUser()
      })
      .preload('role')
      .paginate(filters?.page!, filters?.limit)

    return users
  }

  static async findById(id: number): Promise<User> {
    const user = await User.findOrFail(id)

    await user.load('role')

    return user
  }

  static async createAccount(data: CreateUser): Promise<void> {
    await User.create(data)

    return
  }

  static async changePassword(id: number, data: ChangeUserPassword): Promise<User | boolean> {
    const user = await User.findOrFail(id)

    if (!user.active) return false

    return await user.merge(data).save()
  }

  static async blockAccount(id: number, data: BlockUserAccount): Promise<void> {
    const user = await User.findOrFail(id)

    await user.merge(data).save()

    return
  }

  static async changeRole(id: number, data: ChangeUserRole): Promise<void> {
    const user = await User.findOrFail(id)

    await user.merge(data).save()

    return
  }
}
