/** Every API route lives under `/api/<version>`. Add `API_V2` next to it when v2 starts. */
export const API_V1 = "/api/v1"

/** Better Auth serves its routes (sign-in, callbacks, ...) under here. */
export const AUTH_BASE_PATH = `${API_V1}/auth`
