import React from 'react'

/**
 * This renders the exact embed format required.
 * Keep the attributes exact & the script src pointing to /widget.js in public.
 */
export default function WidgetEmbed({ id = "post-1", title = "Caption This Image", photo = "https://picsum.photos/900/550" }){
  return (
    <div className="my-8">
      <div className="prose">
        <p>Below is the embeddable caption widget — you can paste the same div into any page.</p>
      </div>

      {/* EXACT embed format required by the task */}
      <div className="mt-4">
        <div className="caption-widget cw-host"
             data-id={id}
             data-title={title}
             data-photo={photo}>
        </div>
        <script src="/widget.js"></script>
      </div>
    </div>
  )
}
