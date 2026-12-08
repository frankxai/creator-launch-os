import { ImageResponse } from "next/og"

export const alt = "Creator Launch OS by GenCreator"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "stretch",
          background: "#fbf9f5",
          color: "#221f1b",
          display: "flex",
          height: "100%",
          padding: 48,
          width: "100%",
        }}
      >
        <div
          style={{
            border: "1.5px solid #221f1b",
            display: "flex",
            flex: 1,
            flexDirection: "column",
            justifyContent: "space-between",
            padding: 48,
          }}
        >
          <div
            style={{
              alignItems: "center",
              borderBottom: "1px solid #d5cfc2",
              display: "flex",
              fontSize: 22,
              justifyContent: "space-between",
              paddingBottom: 20,
            }}
          >
            <div style={{ alignItems: "center", display: "flex", gap: 14 }}>
              <span
                style={{
                  background: "#c8322a",
                  borderRadius: 999,
                  height: 16,
                  width: 16,
                }}
              />
              <span>GenCreator · Creator Launch OS</span>
            </div>
            <span style={{ color: "#575148" }}>MIT core + Commercial Kit · v1.1.0</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <span
              style={{
                fontFamily: "Georgia, serif",
                fontSize: 82,
                fontWeight: 400,
                letterSpacing: -2,
                lineHeight: 0.96,
              }}
            >
              Creator Launch OS
            </span>
            <span style={{ color: "#575148", fontSize: 30, marginTop: 22 }}>
              Self-hosted Next.js 16 storefront with HMAC webhook delivery, refund revocation, and agent-readable manifests.
            </span>
          </div>

          <div
            style={{
              borderTop: "1px solid #d5cfc2",
              color: "#575148",
              display: "flex",
              fontSize: 20,
              justifyContent: "space-between",
              paddingTop: 20,
            }}
          >
            <span>pnpm verify · zero required secrets</span>
            <span>delivery_opened · sku_creator_launch_os_v1</span>
          </div>
        </div>
      </div>
    ),
    size,
  )
}
