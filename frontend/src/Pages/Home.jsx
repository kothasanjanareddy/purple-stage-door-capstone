{/*This is Home Page that for now just displays the header*/}


import "../assets/css/Header.css";
import guidingStars from '../assets/images/guidingstars.webp';
import superStars from '../assets/images/superstars.webp';
import welcome from '../assets/images/welcome.webp';

const HomePage = () => {
    return (
        <>
            {/* Header Component */}
            
            {/*Home Page */}
            <div className="container">
                <h5 className="center-align purple-text">HOME</h5>
            </div>

            {/*Some Content */}
           
            <div className="container section">
                <div className="row" style={{ marginTop: '10px', display: 'flex', justifyContent: 'center' }}>
                    <img src={welcome} alt="Welcome" className="responsive-img z-depth-2" style={{ maxHeight: '200px', width: 'auto' }}/>    
                </div>


                <div className="card z-depth-3">
                    <div className="card-content">
                        
                        <p className="flow-text grey-text text-darken-3">
                            Thank you for entering our <span className="purple-text text-darken-2">Purple Stage Door</span>. 
                            You’ve come to the right place to access adapted theatre workshops and programming 
                            for everyone’s role on stage, backstage, and beyond! This is a 
                            <span className="purple-text text-darken-2"> KEY </span> way to access information, 
                            registration, announcements and events with us. 
                            <br></br><br></br>Simply set up your 
                            <span className="purple-text text-darken-2"> Star Profile </span> and get ready to unlock your potential!
                        </p>
                    </div>
                </div><br></br>

                <div className="container">
                    <h5 className="center-align purple-text"><b>Step in. Shine bright. Your stage is waiting.</b></h5>
                </div>

                <div className="row center-align" style={{ marginTop: '2rem' }}>
                    <div className="col s12 m6">
                        <img src={guidingStars} alt="Guiding Stars" className="responsive-img z-depth-2" width="412" height="178"/>
                    </div>
                    <div className="col s12 m6">
                        <img src={superStars} alt="Super Stars" className="responsive-img z-depth-2" width="412" height="178"></img>
                    </div>
                </div>
                <br></br><br></br>
                <br></br><br></br>
            </div>




        </>
    );
};

 
export default HomePage;