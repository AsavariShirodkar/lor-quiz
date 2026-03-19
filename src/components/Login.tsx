import "./Login.css";

function Login() {
  return (
    <div>

      {/* particles */}
      <div id="particles"></div>

      {/* REGISTER VIEW */}
      <div className="view active" id="view-register">
        <div className="card">

          <div className="tbar">
            <span className="dot"></span>
            <span className="dot"></span>
            <span className="dot"></span>
            <span className="tbar-label">TERMINAL v2.4 // REGISTRATION MODULE</span>
          </div>

          <div className="heading-wrap">
            <div className="heading">
              <span>NEW USER</span>
            </div>
          </div>

          <form>

            <div className="field">
              <input type="text" placeholder="Full Name"/>
              <label>FULL NAME</label>
            </div>

            <div className="field">
              <input type="email" placeholder="Email"/>
              <label>EMAIL</label>
            </div>

            <div className="field">
              <input type="text" placeholder="Username"/>
              <label>USERNAME</label>
            </div>

            <div className="field">
              <input type="password" placeholder="Password"/>
              <label>PASSWORD</label>
            </div>

            <button className="btn">REGISTER</button>

          </form>

        </div>
      </div>

    </div>
  );
}

export default Login;