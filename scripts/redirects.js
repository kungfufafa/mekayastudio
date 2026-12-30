// Only the HTTP and www routes use this Worker. Keep the path and query intact.
export default {
  fetch(request) {
    const url = new URL(request.url)
    if (url.origin === 'https://mekayastudio.com')
      return new Response('Unexpected route', { status: 404 })
    url.protocol = 'https:'
    url.hostname = 'mekayastudio.com'
    url.port = ''
    return Response.redirect(url.href, 301)
  },
}
