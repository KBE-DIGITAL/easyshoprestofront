import BreadCrumb from '@/components/BreadCrumb';
import VenteBoissonJour from '@/components/Caissier/VenteBoissonJour';
import VentePlatJour from '@/components/Caissier/VentePlatJour';
import LayoutFastfood from '@/components/LayoutFastfood';
import LayoutFastfood2 from '@/components/LayoutFastfood2';
import { AuthContext } from '@/context/authContext';
import React, { useContext, useEffect, useRef, useState } from 'react';
//import html2pdf from "html2pdf.js";


const VenteDuJourCaissier = () => {

    const { currentUser } = useContext(AuthContext)
    const [userid, setuserId] = useState(null)
    useEffect(() => {
        if (currentUser) {
            setuserId(currentUser.id);
        }
    }, [currentUser]);

    const printRef = useRef(); // ref vers la div à imprimer
    
    // Fonction pour générer le PDF
    const handlePrint = async () => { // Rendons la fonction asynchrone
        
        // **IMPORTATION DYNAMIQUE À L'INTÉRIEUR DE LA FONCTION**
        const html2pdf = (await import('html2pdf.js')).default; 
        
        const element = printRef.current;
        const opt = {
          margin:       [0.5, 0.5, 0.5, 0.5], // en pouces
          filename:     'VentesDuJour.pdf',
          image:        { type: 'jpeg', quality: 0.98 },
          html2canvas:  { scale: 2 },
          jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' }
        };
        html2pdf().set(opt).from(element).save();
    };

  return (
    <LayoutFastfood2>
            <BreadCrumb titre="ventes du jour" /> 
                <div className="row g-3 mb-3">
                    <div class="col-xl-12 col-lg-12">
                    <button hidden
                        onClick={handlePrint}
                        className="btn btn-primary"
                    >
                        Imprimer PDF
                    </button>
                    </div>
                </div>
            <div className="row g-3 mb-3" ref={printRef}>
                <div className="row g-3 mb-3">
                    <div class="col-xl-12 col-lg-12">
                    
                    <div class="text-white text-center">
                        <b>Rapport des ventes du jour <br/>
                         Caisse : {currentUser && currentUser.nom}</b> 
                        
                    </div>
                    </div>
                </div>
                <div class="col-xl-6 col-lg-6">
                    <div className="card">
                        <div class="card-header">
                            <h6>Ventes du jour : Boisson  </h6>
                        </div>
                        <div class="card-body">
                            <VenteBoissonJour />
                        </div>

                    </div>
                </div>
            <div class="col-xl-6 col-lg-6">
                    <div className="card">
                        <div class="card-header">
                            <h6>Ventes du jour : Plat </h6>
                        </div>
                        <div class="card-body">
                            <VentePlatJour />
                        </div>

                    </div>
                </div>
                
            </div>
        </LayoutFastfood2>
  )
}

export default VenteDuJourCaissier