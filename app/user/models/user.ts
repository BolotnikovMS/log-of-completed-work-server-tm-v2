import Role from '#user/models/role'
import { withAuthFinder } from '@adonisjs/auth'
import { DbAccessTokensProvider } from '@adonisjs/auth/access_tokens'
import { compose } from '@adonisjs/core/helpers'
import hash from '@adonisjs/core/services/hash'
import { BaseModel, belongsTo, column, computed, scope } from '@adonisjs/lucid/orm'
import type { ModelQueryBuilderContract } from '@adonisjs/lucid/types/model'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'

type UserQuery = ModelQueryBuilderContract<typeof User>

const AuthFinder = withAuthFinder(() => hash.use('scrypt'), {
  uids: ['email'],
  passwordColumnName: 'password',
})

export default class User extends compose(BaseModel, AuthFinder) {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare roleId: number

  @column({
    consume: (value: string): boolean => Boolean(value),
  })
  declare active: boolean

  @column()
  declare username: string

  @column()
  declare surname: string

  @column()
  declare name: string

  @column()
  declare patronymic: string

  @column()
  declare position: string

  @column()
  declare email: string

  @column({
    serializeAs: null,
  })
  declare password: string

  @computed()
  get fullName() {
    return `${this.surname} ${this.name} ${this.patronymic}`
  }

  @computed()
  get shortName() {
    return `${this.surname} ${this.name.at(0)}.${this.patronymic.at(0)}.`
  }

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  static accessTokens = DbAccessTokensProvider.forModel(User, {
    expiresIn: '30 days',
    prefix: 'oat_',
    table: 'auth_access_tokens',
    type: 'auth_token',
    tokenSecretLength: 40,
  })

  @belongsTo(() => Role)
  declare role: BelongsTo<typeof Role>

  static byActive = scope((queryScope: UserQuery) => {
    queryScope.where('active', '=', 1)
  })

  static cleanUser = scope((queryScope: UserQuery) => {
    queryScope.where((queryWhere) => {
      queryWhere.where('active', '=', 1)
      queryWhere.where('id', '!=', 1)
    })
  })

  static withShortInfo = scope((queryScope: UserQuery) => {
    queryScope.select('surname', 'name', 'patronymic')
  })
}
