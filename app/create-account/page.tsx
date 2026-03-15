"use client"

import '../stylesheets/accountCreation.css'
import Link from "next/link";

export default function CreateAccount(){
    return(
        <div className='account-creation'>
            No accounts to be created. Please return to the
            <Link href="/" className='link'>main page</Link>
            .
        </div>
    )
}