/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: [],
  },
  // API 라우트에서 파일 업로드 크기 제한
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
  output: 'export'
}

module.exports = nextConfig

