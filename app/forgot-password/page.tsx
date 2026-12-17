"use client"

import '../stylesheets/forgotPassword.css'
import Link from "next/link";

export default function ForgotPassword(){
    return(
        <div className='forgot-password'>
            <p>Username: User</p>
            <p>Password: User</p>
            <Link href="/" className='link'> Return to main page here</Link>
        </div>
    )
}