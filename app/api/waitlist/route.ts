import {
  hashEmail,
  readWaitlistPublicState,
  readWaitlistRuntime,
  resolveWaitlistStore,
  submitWaitlistSignal,
  WaitlistStorageError,
  WaitlistValidationError,
} from "@/lib/waitlist/store"

const noStore = { "Cache-Control": "no-store" } as const

export async function GET() {
  const runtime = readWaitlistRuntime()
  const store = resolveWaitlistStore(runtime)
  const state = await readWaitlistPublicState(runtime, store)
  return Response.json(state, { headers: noStore })
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json(
      { ok: false, state: "invalid_json", detail: "Request body must be valid JSON." },
      { status: 400, headers: noStore },
    )
  }

  try {
    const receipt = await submitWaitlistSignal(body)
    return Response.json(receipt, { status: 200, headers: noStore })
  } catch (error) {
    if (error instanceof WaitlistValidationError) {
      return Response.json(
        { ok: false, state: "validation_error", field: error.field, detail: error.message },
        { status: 400, headers: noStore },
      )
    }
    if (error instanceof WaitlistStorageError) {
      const candidateEmail =
        body && typeof body === "object" && "email" in body && typeof body.email === "string"
          ? hashEmail(body.email).slice(0, 12)
          : "unknown"
      // Never log raw email addresses. Log only the truncated SHA-256 hash and error code.
      console.error(
        JSON.stringify({
          level: "error",
          event: "waitlist_storage_error",
          code: error.code,
          emailHashPrefix: candidateEmail,
        }),
      )
      return Response.json(
        { ok: false, state: error.code, detail: error.message },
        { status: 503, headers: noStore },
      )
    }
    throw error
  }
}
