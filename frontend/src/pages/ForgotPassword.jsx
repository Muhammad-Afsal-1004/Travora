import React, { useState } from 'react'
import { Link } from 'react-router-dom'

function ForgotPassword() {

    const [email, setEmail] = useState('')

    const handleSubmit = (e) => {
        e.preventDefault()
        // Backend OTP integration will be added next.
    }

    return (
        <div className="login-page">
            <div className="login-card">

                <div className="login-logo">
                    travora<span>.</span>
                </div>

                <h2>Forgot Password?</h2>

                <p className="login-subtitle">
                    Don't worry! Enter your registered email address.
                    We'll help you reset your password.
                </p>

                <form onSubmit={handleSubmit}>

                    <label>Email Address</label>

                    <input
                        type="email"
                        className="form-control"
                        placeholder="example@gmail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <button className="login-submit" type="submit">
                        Continue
                    </button>

                </form>

                <Link to="/login" className="login-back">
                    ← Back to Login
                </Link>

            </div>
        </div>
    )
}

export default ForgotPassword