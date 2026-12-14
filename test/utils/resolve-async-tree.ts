import { cloneElement, isValidElement, type ReactNode } from "react";

type AsyncComponent = (props: unknown) => Promise<ReactNode>;

const isAsyncComponent = (type: unknown): type is AsyncComponent =>
  typeof type === "function" && type.constructor.name === "AsyncFunction";

/**
 * Awaits every async Server Component in an element tree, so a page that nests them can be
 * rendered by the client renderer in jsdom. Sync and client components are left as they are.
 */
export const resolveAsyncTree = async (node: ReactNode): Promise<ReactNode> => {
  if (Array.isArray(node)) return Promise.all(node.map(resolveAsyncTree));
  if (!isValidElement(node)) return node;

  if (isAsyncComponent(node.type)) return resolveAsyncTree(await node.type(node.props));

  const { children } = node.props as { children?: ReactNode };
  if (children === undefined) return node;

  return cloneElement(node, undefined, await resolveAsyncTree(children));
};
