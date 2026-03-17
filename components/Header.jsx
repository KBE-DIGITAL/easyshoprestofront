import { useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { AuthContext } from '@/context/authContext';
import Link from 'next/link';
import Image from 'next/image';


const Header = () => {
	const {currentUser, logout} = useContext(AuthContext)
    const router = useRouter();
    const handleLogout = async (e) =>{
        e.preventDefault()
        try {
          await logout()
          router.push('/Login');
        }catch (error) {
              alert('Impossiv', error);
            }
      }

  return (
    <div className="container-xxl">
	<div className="header">
                <nav className="navbar py-4">
                    <div className="container-xxl">
                        <div className="h-right d-flex align-items-center mr-5 mr-lg-0 order-1">
                            <div className="dropdown user-profile ml-2 ml-sm-3 d-flex align-items-center zindex-popover">
                                <div className="u-info me-2">
                                    <p className="mb-0 text-end line-height-sm ">
										<span className="font-weight-bold"  style={{color:"#fff"}}>
											{currentUser && currentUser.nom }
										</span></p>
                                    <small  style={{color:"#ffe489"}}>{currentUser && currentUser.role }</small>
                                </div>
                                <div className="dropdown-menu rounded-lg shadow border-0 dropdown-animation dropdown-menu-end p-0 m-0">
                                    <div className="card border-0 w280">
                                        <div className="card-body pb-0">
                                            <div className="d-flex py-1">
                                                <img className="avatar rounded-circle" src="/img/profile_av.png" alt="profile"/>
                                                <div className="flex-fill ms-3">
                                                    <p className="mb-0"><span className="font-weight-bold" style={{color:"#fff"}}>{currentUser && currentUser.nom }</span></p>
                                                    <small className="" style={{color:"#fff"}}>{currentUser && currentUser.email }</small>
                                                </div>
                                            </div>
                                            <div><hr className="dropdown-divider border-dark"/></div>
                                        </div>
                                        <div className="list-group m-2 ">
                                            { currentUser &&
												<a onClick={handleLogout} style={{ cursor: 'pointer' }} className="list-group-item list-group-item-action border-0 ">
													<i className="icofont-logout fs-5 me-3"></i>
													Déconnexion
												</a>
											}
										</div>
                                    </div>
                                </div>
                            </div>
                            <div className="setting ms-2">
                            { currentUser &&
                                    <button type="button" className="btn btn-danger border lift m-1 ">
                                        <a onClick={handleLogout} style={{ cursor: 'pointer' }}>
                                        <i className='icofont-logout fs-5'></i> Déconnexion
                                        </a>
                                     </button>
                                }
                            </div>
                        </div>
                        <button className="navbar-toggler p-0 border-0 menu-toggle order-3" type="button" data-bs-toggle="collapse" data-bs-target="#mainHeader">
                            <span className="fa fa-bars"></span>
                        </button>
                        <div className="order-0 col-lg-4 col-md-4 col-sm-12 col-12 mb-3 mb-md-0 ">
                            <span className="logo-text">
                                <Image src="/logo_es.png" alt="Logo" width={150} height={42} style={{borderRadius: '10px'}}/>
                            </span>
                        </div>
                        <div className="d-flex  col-lg-4 col-md-4 col-sm-12 col-12 mb-3  ">
                            <button type="button" className="btn btn-warning text-black mr-3">
                                <i className="icofont-home"></i> 
                                <Link href="/MenuPage" style={{color:'#000'}}> <b>MENU PRINCIPAL</b></Link>
                            </button>
                        </div>
                    </div>
                </nav>
            </div>
            </div>
  )
}

export default Header