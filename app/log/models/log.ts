import type { LogAction } from '#log/types/index'
import { User } from '#user/index'
import { BaseModel, belongsTo, column, scope } from '@adonisjs/lucid/orm'
import type { ModelQueryBuilderContract } from '@adonisjs/lucid/types/model'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'

type LogQuery = ModelQueryBuilderContract<typeof Log>

export default class Log extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number | null

  @column()
  declare url: string | null

  @column()
  declare method: string | null

  @column()
  declare statusCode: number | null

  @column()
  declare action: LogAction

  @column()
  declare errorType: string | null

  @column()
  declare errorMessage: string | null

  @column()
  declare model: string | null

  @column()
  declare data: string | null

  @column()
  declare changes: string | null

  @column()
  declare ipAddress: string | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  static byAction = scope((queryScope, action: string) => {
    const query = queryScope as LogQuery

    query.where('action', '=', action)
  })
}
