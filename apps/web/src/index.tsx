import { render } from "solid-js/web";
import { Router, Route } from "@solidjs/router";

function App() {
  return <div>Attedance Web — scaffold OK</div>;
}

render(
  () => (
    <Router>
      <Route path="/" component={App} />
    </Router>
  ),
  document.getElementById("root")!,
);
