import { MDXRemote } from 'next-mdx-remote-client/rsc'
import { mdxComponents } from '@/mdx-components'
import remarkGfm from 'remark-gfm'

interface MdxContentProps {
  source: string
}

const MdxContent = ({ source }: MdxContentProps) => (
  <MDXRemote
    source={source}
    components={mdxComponents}
    options={{
      mdxOptions: {
        remarkPlugins: [remarkGfm],
      },
    }}
  />
)

export default MdxContent
