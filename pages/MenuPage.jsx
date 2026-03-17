import { StaticIP } from '@/config/staticip';
import { AuthContext } from '@/context/authContext';
import Link from 'next/link'
import { useRouter } from 'next/router';
import React, { useContext, useEffect, useState } from 'react'
import { AlertCircle, BookOpen, Briefcase, ChevronDown, Columns, CreditCard, Download, DownloadCloud, Info, PieChart, RefreshCcw, ShoppingCart, Unlock, Users } from 'react-feather';
import Image from 'next/image';
import LayoutFastfood2 from '@/components/LayoutFastfood2';

const MenuPage = () => {
    const { currentUser, logout } = useContext(AuthContext)
    const router = useRouter();
    const [userid, setuserId] = useState(null)
    const handleLogout = async (e) => {
        e.preventDefault()
        try {
                await logout()
                router.push('/Login');
            } catch (error) {
                alert('Impossiv', error);
            }
        }
    useEffect(() => {
        if (currentUser) {
                setuserId(currentUser.id);
        }
    }, [currentUser]);

    const handleExport = () => {
        window.open(`${StaticIP}api/export/export-db`, '_blank');
        //axios.get(`${StaticIP}api/uniteconversion/liste2`)
    };
    
  return (
    <>
   
    <LayoutFastfood2>
        <div className="container-xxl">
            {
                currentUser && currentUser.role =="Admin" &&
                <>
                  <div className='row text-center'>  
                     
                     
                </div>
                <div className='row'>  
                  
                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                        <div className='card zoom-card shadow-sm h-100'>
                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                <Link href='/fastfood/Vente' className='card-clickable-area'>
                                    <CreditCard size={40} className="mb-3" />
                                    <span className='fw-bold'>Nouvelle vente</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                        <div className='card zoom-card shadow-sm h-100'>
                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                <Link href='/fastfood/ToutesLesVentes' className='card-clickable-area'>
                                    <ShoppingCart size={40} className="mb-3" />
                                    <span className='fw-bold'>Toutes les ventes</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                        <div className='card zoom-card shadow-sm h-100'>
                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                <Link href='/fastfood/VenteDuJour' className='card-clickable-area'>
                                    <PieChart size={40} className="mb-3" />
                                    <span className='fw-bold'>Récap. des Ventes du jour</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                        <div className='card zoom-card shadow-sm h-100'>
                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                <Link href='/fastfood/Produit' className='card-clickable-area'>
                                    <Briefcase size={40} className="mb-3" />
                                    <span className='fw-bold'>Créer/Liste des Aliments sources</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
                <div className='row'>
                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                        <div className='card zoom-card shadow-sm h-100'>
                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                <Link href='/fastfood/Categorie' className='card-clickable-area'>
                                    <Briefcase size={40} className="mb-3" />
                                    <span className='fw-bold'>Gestion des Catégories</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                        <div className='card zoom-card shadow-sm h-100'>
                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                <Link href='/fastfood/UniteConversion' className='card-clickable-area'>
                                    <Briefcase size={40} className="mb-3" />
                                    <span className='fw-bold'>Produits à vendre (Boissons / Plats)</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                        <div className='card zoom-card shadow-sm h-100'>
                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                <Link href='/fastfood/Appro' className='card-clickable-area'>
                                    <ChevronDown size={40} className="mb-3" />
                                    <span className='fw-bold'>Appro. aliment sources</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                        <div className='card zoom-card shadow-sm h-100'>
                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                <Link href='/fastfood/ApproBoissons' className='card-clickable-area'>
                                    <ChevronDown size={40} className="mb-3" />
                                    <span className='fw-bold'>Approvision. Boissons</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>

                    
                <div className='row' style={{marginTop:'10px'}}>  
                    
                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                        <div className='card zoom-card shadow-sm h-100'>
                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                <Link href='/fastfood/Transfert' className='card-clickable-area'>
                                    <ChevronDown size={40} className="mb-3" />
                                    <span className='fw-bold'>Transfert Boissons</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                        <div className='card zoom-card shadow-sm h-100'>
                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                <Link href='/fastfood/Inventaire' className='card-clickable-area'>
                                    <Columns size={40} className="mb-3" />
                                    <span className='fw-bold'>Inventaire aliments sources</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                        <div className='card zoom-card shadow-sm h-100'>
                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                <Link href='/fastfood/Inventaireboisson' className='card-clickable-area'>
                                    <Columns size={40} className="mb-3" />
                                    <span className='fw-bold'>Inventaire boissons</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                    <div className='col-lg-3 col-md-3 col-xs-12 mt-3'>
                            <div className='card zoom-card shadow-sm h-100'>
                                <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                    <Link href='/fastfood/Salon' className='card-clickable-area'>
                                        <Info size={40} className="mb-3" />
                                        <span className='fw-bold'>Salons  </span>
                                    </Link>
                                </div>
                            </div>
                        </div>
                </div>

                <div className='row' style={{marginTop:'10px'}}>  
                    
                    <div className='col-lg-3 col-md-3 col-xs-12 mt-3'>
                            <div className='card zoom-card shadow-sm h-100'>
                                <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                    <Link href='/fastfood/Emplacement' className='card-clickable-area'>
                                        <Info size={40} className="mb-3" />
                                        <span className='fw-bold'>Emplacements  </span>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    <div className='col-lg-3 col-md-3 col-xs-12 mt-3'>
                            <div className='card zoom-card shadow-sm h-100'>
                                <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                    <Link href='/fastfood/Table' className='card-clickable-area'>
                                        <Info size={40} className="mb-3" />
                                        <span className='fw-bold'>Tables  </span>
                                    </Link>
                                </div>
                            </div>
                        </div>

                        <div className='col-lg-3 col-md-3 col-xs-12 mt-3'>
                            <div className='card zoom-card shadow-sm h-100'>
                                <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                    <Link href='/fastfood/Moyenpaiement' className='card-clickable-area'>
                                        <Info size={40} className="mb-3" />
                                        <span className='fw-bold'>Moyen de paiement  </span>
                                    </Link>
                                </div>
                            </div>
                        </div>
                        
                  <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                        <div className='card zoom-card shadow-sm h-100'>
                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                <Link href='/fastfood/Utilisateur' className='card-clickable-area'>
                                    <Users size={40} className="mb-3" />
                                    <span className='fw-bold'>Comptes utilisateurs</span>
                                </Link>
                            </div>
                        </div>
                    </div>

                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                        <div className='card zoom-card shadow-sm h-100'>
                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                <Link href='/fastfood/ModifierPassword' className='card-clickable-area'>
                                    <Unlock size={40} className="mb-3" />
                                    <span className='fw-bold'>Modifier mot de passe</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                    <div className='col-lg-3 col-md-3 col-xs-12 mt-3'>
                            <div className='card zoom-card shadow-sm h-100'>
                                <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                    <Link href='/Config' className='card-clickable-area'>
                                        <Info size={40} className="mb-3" />
                                        <span className='fw-bold'>Infos Entreprise  </span>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                        <div className='card zoom-card shadow-sm h-100'>
                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                <Link href='/fastfood/ProduitSeuil' className='card-clickable-area'>
                                    <AlertCircle size={40} className="mb-3" />
                                    <span className='fw-bold'>Produits au seuil de stock</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                        <div className='card zoom-card shadow-sm h-100'>
                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                <Link href='/fastfood/Tendances' className='card-clickable-area'>
                                    <PieChart size={40} className="mb-3" />
                                    <span className='fw-bold'>Tendances des ventes</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                    </div>

                <div className='row' style={{marginTop:'10px'}}> 
                    
                                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1' hidden>
                                        <div className='card zoom-card shadow-sm h-100'>
                                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                                <Link href='/fastfood/VenteDuJourCaissier' className='card-clickable-area'>
                                                    <BookOpen size={40} className="mb-3" />
                                                    <span className='fw-bold'>Mon Journal caisse </span>
                                                </Link>
                                            </div>
                                        </div>
                                    </div>

                                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                                        <div className='card zoom-card shadow-sm h-100'>
                                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                                <Link href='/fastfood/RapportXCaisse' className='card-clickable-area'>
                                                    <BookOpen size={40} className="mb-3" />
                                                    <span className='fw-bold'>Rapport Xcaisse </span>
                                                </Link>
                                            </div>
                                        </div>
                                    </div>

                                    <div className='col-lg-3 col-md-3 col-xs-12'>
                                        <div className='card zoom-card shadow-sm h-100'>
                                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                                <Link href='/fastfood/Dashboard' className='card-clickable-area'>
                                                    <PieChart size={40} className="mb-3" />
                                                    <span className='fw-bold'>Tableau de bord  vue d'ensemble</span>
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                                        <div className='card zoom-card shadow-sm h-100'>
                                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                                <Link href='#' className='card-clickable-area' onClick={handleExport}>
                                                    <Download size={40} className="mb-3" />
                                                    <span className='fw-bold'>Exporter la base de données  </span>
                                                </Link>
                                            </div>
                                        </div>
                                    </div>

                                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                                        <div className='card zoom-card shadow-sm h-100'>
                                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                                <Link href='/fastfood/ImportDb' className='card-clickable-area'>
                                                    <DownloadCloud size={40} className="mb-3" />
                                                    <span className='fw-bold'>Importer base de données  </span>
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                    </div>
                  
                </>
                    }
                    {
                currentUser && (currentUser.role =="Caisse" || currentUser.role =="User") &&
                <>
                <div className='row' style={{marginTop:'10px'}}>
                                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                                        <div className='card zoom-card shadow-sm h-100'>
                                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                                <Link href='/fastfood/Caisse' className='card-clickable-area'>
                                                    <CreditCard size={40} className="mb-3" />
                                                    <span className='fw-bold'>Gestion des Caisses</span>
                                                </Link>
                                            </div>
                                        </div> 
                                    </div>
                                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                                        <div className='card zoom-card shadow-sm h-100'>
                                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                                <Link href='/fastfood/Vente' className='card-clickable-area'>
                                                    <CreditCard size={40} className="mb-3" />
                                                    <span className='fw-bold'>Nouvelle vente</span>
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                                        <div className='card zoom-card shadow-sm h-100'>
                                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                                <Link href='/fastfood/Depense' className='card-clickable-area'>
                                                    <CreditCard size={40} className="mb-3" />
                                                    <span className='fw-bold'>Dépenses</span>
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                                        <div className='card zoom-card shadow-sm h-100'>
                                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                                <Link href='/fastfood/Recette' className='card-clickable-area'>
                                                    <CreditCard size={40} className="mb-3" />
                                                    <span className='fw-bold'>Autres Recettes</span>
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1' hidden>
                                        <div className='card zoom-card shadow-sm h-100'>
                                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                                <Link href='/fastfood/VenteDuJourCaissier' className='card-clickable-area'>
                                                    <BookOpen size={40} className="mb-3" />
                                                    <span className='fw-bold'>Journal de caisse</span>
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                                        <div className='card zoom-card shadow-sm h-100'>
                                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                                <Link href='/fastfood/RapportXCaisse' className='card-clickable-area'>
                                                    <BookOpen size={40} className="mb-3" />
                                                    <span className='fw-bold'>Mon Rapport Xcaisse </span>
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                                        <div className='card zoom-card shadow-sm h-100'>
                                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                                <Link href='/fastfood/VenteValidee' className='card-clickable-area'>
                                                    <ShoppingCart size={40} className="mb-3" />
                                                    <span className='fw-bold'>Toutes les ventes</span>
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                                        <div className='card zoom-card shadow-sm h-100'>
                                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                                <Link href='/fastfood/VenteEnCours' className='card-clickable-area'>
                                                    <RefreshCcw size={40} className="mb-3" />
                                                    <span className='fw-bold'>Ventes en cours </span>
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                    <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                                        <div className='card zoom-card shadow-sm h-100'>
                                            <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                                <Link href='/fastfood/ModifierPassword' className='card-clickable-area'>
                                                    <Unlock size={40} className="mb-3" />
                                                    <span className='fw-bold'>Modifier mot de passe </span>
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                </>
            }
             {
                currentUser && currentUser.role =="Serveur" &&
                <>
                <div className='row' style={{marginTop:'10px'}}>
                        <div className='col-lg-3 col-md-3 col-xs-12 mt-1'>
                            <div className='card zoom-card shadow-sm h-100'>
                                <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                    <Link href='/fastfood/VenteServeuse' className='card-clickable-area'>
                                        <CreditCard size={40} className="mb-3" />
                                        <span className='fw-bold'>Commande</span>
                                    </Link>
                                </div>
                            </div>
                        </div>
                        </div>
                    </>
                        }
                        {
                currentUser && currentUser.role =="Promoteur" &&
                <>
                <div className='row' style={{marginTop:'10px'}}>
                        <div className='col-lg-6 col-md-6 col-xs-12 mt-1'>
                            <div className='card zoom-card shadow-sm h-100'>
                                <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                    <Link href='/fastfood/DashboardPromoteur' className='card-clickable-area'>
                                        <CreditCard size={40} className="mb-3" />
                                        <span className='fw-bold'>Dashboard du Promoteur</span>
                                    </Link>
                                </div>
                            </div>
                        </div>
                        <div className='col-lg-6 col-md-6 col-xs-12 mt-1'>
                            <div className='card zoom-card shadow-sm h-100'>
                                <div className='card-body p-0'> {/* p-0 pour que le lien occupe tout l'espace */}
                                    <Link href='/fastfood/ProduitLesplusVendus' className='card-clickable-area'>
                                        <CreditCard size={40} className="mb-3" />
                                        <span className='fw-bold'>Top ventes</span>
                                    </Link>
                                </div>
                            </div>
                        </div>
                        </div>
                    </>
                        }
        
            <div className='row'>
                <div className="col-12 mb-3 text-center mt-1">
                    { currentUser &&
                        <a onClick={handleLogout} style={{ cursor: 'pointer', color:'red', marginTop:'30px' }} className="list-group-item list-group-item-action border-0 ">
                            <i className="icofont-logout fs-5 me-3"></i>
                            Déconnexion
                        </a>
                    }
                </div>
                </div>
                </div>
        </LayoutFastfood2>
       
    </>     
        
  )
}

export default MenuPage