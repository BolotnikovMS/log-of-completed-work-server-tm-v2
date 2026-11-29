import type { baseQueryParamsValidator } from '#shared/validators/query_param'
import { urlParamIdValidator } from '#shared/validators/url_params_id'
import type { Infer } from '@vinejs/vine/types'

export type UrlParamId = Infer<typeof urlParamIdValidator>
export type BaseQueryParams = Infer<typeof baseQueryParamsValidator>
