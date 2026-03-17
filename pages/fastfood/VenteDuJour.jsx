import BreadCrumb from '@/components/BreadCrumb'
// import LayoutFastfood from '@/components/LayoutFastfood'
// import VenteBoissonJour from '@/components/Admin/VenteBoissonJour'
// import VentePlatJour from '@/components/Admin/VentePlatJour'
// import VentesJour from '@/components/Admin/VentesJour'
import React, { useEffect, useRef, useState } from 'react'
// import VentesFilter from '@/components/Admin/VentesTable'
import VentesTable from '@/components/Admin/VentesTable'
import LayoutFastfood2 from '@/components/LayoutFastfood2'
//import html2pdf from "html2pdf.js";

const VenteDuJour = () => {
    const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [search, setSearch] = useState(false);

  const handleSearch = () => {
    if (dateDebut && dateFin) {
      setSearch(true);
    } else {
      alert("Veuillez sélectionner une date de début et une date de fin.");
    }
  };

  const [html2pdf, setHtml2pdf] = useState(null);

  useEffect(() => {
  import("html2pdf.js").then((mod) => {
    setHtml2pdf(() => (mod.default ? mod.default : mod));
  });
}, []);

  const generatePdf = () => {
  if (!html2pdf) return;

  const element = document.getElementById("contentToPrint");
  html2pdf()
    .from(element)
    .set({
      margin: 10,
      filename: "ventes.pdf",
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    })
    .save();
};

    return (
        <LayoutFastfood2>
            <BreadCrumb titre="ventes du jour" />
            <div className="row g-3 mb-3">
                <div className="container mt-4">

      {/* Formulaire de sélection */}
      <div className="row mb-4">
        <div className="col-md-3">
          <label className="form-label">Date début</label>
          <input
            type="date"
            className="form-control"
            value={dateDebut}
            onChange={(e) => setDateDebut(e.target.value)}
          />
        </div>
        <div className="col-md-3">
          <label className="form-label">Date fin</label>
          <input
            type="date"
            className="form-control"
            value={dateFin}
            onChange={(e) => setDateFin(e.target.value)}
          />
        </div>
        <div className="col-md-3 d-flex align-items-end">
          <button className="btn btn-primary w-100" onClick={handleSearch}>
            Rechercher
          </button>
        </div>

        <div className="col-md-3 d-flex align-items-end">
          <button
                onClick={generatePdf}
                className="btn btn-primary"
                hidden
            >
                Imprimer PDF
            </button>
        </div>
        
      </div>
      </div>
      </div>
            <div className="row g-3 mb-3" id="contentToPrint">
                    <div className="col-xl-12 col-lg-12 text-white">
                    
                    <center>
                        <b>Rapport des ventes du jour : <b>{new Date(dateDebut).toDateString()} -  { (dateDebut !== dateFin) && new Date(dateFin).toDateString() }</b> <br/>
                         </b> 
                    </center>
                    </div>
                

            <div class="col-xl-6 col-lg-6">
                    <div className="card">
                        <div class="card-header">
                            <h6>Ventes : Boisson </h6>
                        </div>
                        <div class="card-body">
                            <VentesTable type="Boisson" dateDebut={dateDebut} dateFin={dateFin} />
                        </div>

                    </div>
                </div>
                <div class="col-xl-6 col-lg-6">
                    <div className="card">
                        <div class="card-header">
                            <h6>Ventes : Plat  </h6>
                        </div>
                        <div class="card-body">
                            <VentesTable type="Plat" dateDebut={dateDebut} dateFin={dateFin} />
                        </div>

                    </div>
                </div>
                
            </div>
        </LayoutFastfood2>
    )
}

export default VenteDuJour