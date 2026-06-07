// src/pages/Consents.jsx
// This page displays consent information for Members and Volunteers

import "../assets/css/Header.css";
import { useNavigate } from "react-router-dom";

const Consents = () => {
  const navigate = useNavigate();

  return (
    <>
      {/* Header Placeholder */}

      {/* Consents Page */}
      <div className="container">
        <h5 className="center-align purple-text">CONSENTS</h5>
      </div>

      <div className="container section">
        {/* ===== Members Section ===== */}
        <div className="card z-depth-3">
          <div className="card-content">
            <h5 className="purple-text text-darken-2 center-align">
              <b>Members</b>
            </h5>
            <br />

            <p className="flow-text grey-text text-darken-3">
              <b>PHOTO & VIDEO WAIVER:</b> Each participant and their legal guardian(s) hereby release
              <span className="purple-text text-darken-2"> Purple Stage Door Productions </span>
              the rights to all photography and video taken by or for Purple Stage Door Productions during
              classes or performances, for use in advertising and promotion, including television coverage.
              This includes use by our partner, The Dance Fam & Rehab, with prior permission from Purple Stage Door Productions.
            </p>
            <br />

            <p className="flow-text grey-text text-darken-3">
              <b>INJURY WAIVER:</b> Each participant and their legal guardian(s) hereby release
              <span className="purple-text text-darken-2"> Purple Stage Door Productions </span>
              and our partner, The Dance Fam & Rehab, their Directors, Teachers and Employees from any claim
              for personal injury sustained in, on, or about the facilities or performance venues.
            </p>
            <br />

            <p className="flow-text grey-text text-darken-3">
              <b>CLASS ATTIRE:</b> All participants are asked to bring and wear indoor shoes to all classes/rehearsals.
              <br />
              Optional: Purple Stage Door Stage Crew black t-shirt ($25). Please contact Tara or your CLNH contact to purchase.
            </p>
            <br />

            <p className="flow-text grey-text text-darken-3">
              <b>UPDATES:</b> Please stay up to date with rehearsal and show information by checking emails from
              <span className="purple-text text-darken-2"> purplestagedoor@gmail.com </span> and reading newsletters and show updates.
              Communication for our program will come primarily from Tara at Purple Stage Door Productions.
            </p>
            <br />

            <p className="flow-text grey-text text-darken-3">
              <b>REFUND POLICY:</b> There are no refunds for cancellations once a program is paid for. If notice of cancellation is
              made 30 days before the program start date, credit only will be offered (valid for 1 year).
            </p>
          </div>
        </div>

        <br /><br />

        {/* ===== Volunteers Section ===== */}
        <div className="card z-depth-3">
          <div className="card-content">
            <h5 className="purple-text text-darken-2 center-align">
              <b>Volunteers</b>
            </h5>
            <br />

            <p className="flow-text grey-text text-darken-3">
              <b>PHOTO & VIDEO WAIVER:</b> Each Guiding Star hereby releases
              <span className="purple-text text-darken-2"> Purple Stage Door Productions </span>
              the rights to all photography and video taken during classes or performances for use in advertising and promotion.
            </p>
            <br />

            <p className="flow-text grey-text text-darken-3">
              <b>INJURY WAIVER:</b> Each Guiding Star hereby releases
              <span className="purple-text text-darken-2"> Purple Stage Door Productions </span>
              and The Dance Fam & Rehab from any claim for personal injury sustained in, on, or about the facilities.
            </p>
            <br />

            <p className="flow-text grey-text text-darken-3">
              <b>CLASS ATTIRE:</b> All participants should bring indoor shoes and wear comfortable clothing. Long hair tied back is preferred.
              Attire for recital day will be communicated later.
            </p>
            <br />

            <p className="flow-text grey-text text-darken-3">
              Communication will come primarily from Tara & Janaye at
              <span className="purple-text text-darken-2"> Purple Stage Door Productions</span>.
              Recital details will be managed by
              <span className="purple-text text-darken-2"> The Dance Fam & Rehab </span> (our host).
            </p>
          </div>
        </div>

        {/* ===== Agree Button ===== */}
        <div className="center-align" style={{ marginTop: "50px" }}>
          <button
            className="btn-large waves-effect waves-light purple-btn"
            style={{ width: "250px", fontSize: "18px" }}
            onClick={() => navigate("/signup")}
          >
            I Agree
          </button>
        </div>

        <br /><br /><br />
      </div>
    </>
  );
};

export default Consents;
