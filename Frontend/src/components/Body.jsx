
import "../styles/body.css";
import logoMylukas from "../assets/LogoMylukas.gif";

function Body() {
  return (
    <div className="body">
      <img
        src={logoMylukas}
        alt="MyLukas Aplicación Financiera"
        className="logoMylukas"
      />
    </div>
  );
}

export default Body;