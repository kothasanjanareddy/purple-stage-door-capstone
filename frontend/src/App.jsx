//Backend url : https://purple-stage-door-productions.onrender.com
//Frontend url : https://purple-stage-door-productions-gnxl.onrender.com

//Handles main frontend functionality

//Actual Code
//Using Hashrouter for proper deployment to render
import { HashRouter as Router } from "react-router-dom";
import AppRoutes from "./routes";
import { UserProvider } from "./context/UserContext";
import Header from "./Components/Header/Header";
import Footer from "./Components/Footer/Footer";

function App(){
  return (
    <Router>
      <UserProvider>
        <Header />
            
            <br></br>

        <AppRoutes />

        <br></br>
        <br></br>
        <br></br>

        <Footer />
      </UserProvider>
    </Router>
  );
}

export default App;
