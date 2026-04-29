import CopyButton from '../CopyButton'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const CodeBlock = ({ className, children, ...props }: any) => {
  const text = Array.isArray(children) ? children.join('') : String(children)

  return (
    <div className="relative my-4">
      <CopyButton text={text} />

      <pre className="overflow-x-auto rounded-lg bg-slate-800 p-4 text-sm text-slate-100">
        <code className={className} {...props}>
          {children}
        </code>
      </pre>
    </div>
  )
}

export default CodeBlock
