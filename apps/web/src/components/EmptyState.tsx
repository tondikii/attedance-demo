/**
 * Empty state placeholder used across list/table pages (2A.13).
 */

import { InboxIcon } from "./icons";

export function EmptyState(props: { title: string; body?: string }) {
  return (
    <div class="empty-state">
      <InboxIcon size={40} />
      <div class="empty-state-title">{props.title}</div>
      <Show body={props.body} />
    </div>
  );
}

function Show(props: { body?: string }) {
  return props.body ? <div class="empty-state-body">{props.body}</div> : null;
}
