import React from 'react'

import './Welcome.css'

const Welcome = () => {
  return (
    <div className='welceome_main'>
              <img src="/images/logo/logo_line.png" alt="logo" className="login_logo" />
                    <div className="welcome_content">
        <h3>Welcome <span>Back!</span></h3>
        </div>
    </div>
  )
}

export default Welcome