import { apiClient } from './api-client'
import type {
  CreateResidentInput,
  ResidentDetail,
  ResidentId,
  ResidentListItem,
} from './api-types'

export const residentRepository = {
  list(signal?: AbortSignal): Promise<ResidentListItem[]> {
    return apiClient.get('/api/residents', signal)
  },

  get(id: ResidentId, signal?: AbortSignal): Promise<ResidentDetail> {
    return apiClient.get(`/api/residents/${encodeURIComponent(id)}`, signal)
  },

  create(input: CreateResidentInput, signal?: AbortSignal): Promise<ResidentDetail> {
    return apiClient.postJson('/api/residents', input, signal)
  },
}
