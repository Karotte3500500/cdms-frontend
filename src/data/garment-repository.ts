import { apiClient } from './api-client'
import type {
  CreateGarmentInput,
  EditGarmentInput,
  GarmentDetail,
  GarmentId,
  GarmentStatus,
  ResidentId,
} from './api-types'

function garmentForm(input: EditGarmentInput): FormData {
  const form = new FormData()
  form.set('name', input.name)
  form.set('category', input.category)
  form.set('note', input.note ?? '')
  if (input.photo) form.set('photo', input.photo)
  return form
}

export const garmentRepository = {
  get(id: GarmentId, signal?: AbortSignal): Promise<GarmentDetail> {
    return apiClient.get(`/api/garments/${encodeURIComponent(id)}`, signal)
  },

  create(
    residentId: ResidentId,
    input: CreateGarmentInput,
    signal?: AbortSignal,
  ): Promise<GarmentDetail> {
    const form = garmentForm(input)
    if (input.status !== undefined) form.set('status', input.status)
    return apiClient.sendForm(
      `/api/residents/${encodeURIComponent(residentId)}/garments`,
      'POST',
      form,
      signal,
    )
  },

  update(id: GarmentId, input: EditGarmentInput, signal?: AbortSignal): Promise<GarmentDetail> {
    return apiClient.sendForm(
      `/api/garments/${encodeURIComponent(id)}`,
      'PATCH',
      garmentForm(input),
      signal,
    )
  },

  changeStatus(
    id: GarmentId,
    status: GarmentStatus,
    signal?: AbortSignal,
  ): Promise<GarmentDetail> {
    return apiClient.postJson(`/api/garments/${encodeURIComponent(id)}/status`, { status }, signal)
  },
}
