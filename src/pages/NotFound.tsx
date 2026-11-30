import "./NotFound.css";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="not-found">
      <h1>Page not found</h1>
      <p>This lesson does not exist or is not written yet. <Link to="/">Go to the chapter list</Link>.</p>
    </div>
  );
}
