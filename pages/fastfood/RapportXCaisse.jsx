"use client";

import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { StaticIP } from "@/config/staticip";
import { AuthContext } from "@/context/authContext";
import LayoutFastfood2 from "@/components/LayoutFastfood2";
import BreadCrumb from "@/components/BreadCrumb";

const RapportXCaisse = () => {
  const { currentUser } = useContext(AuthContext);
  const [boissons, setBoissons] = useState([]);
  const [plats, setPlats] = useState([]);
  const [stats, setStats] = useState({ boissonsTotal: 0, platsTotal: 0, global: 0, salon : 0});
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState({
    salon: 0,
    valide: 0,
    annule: 0,
    enCours: 0
  });

  const fetchData = async () => {
    if (!currentUser?.id) return;
    setLoading(true);
    try {
      // Exécution des deux appels en parallèle
      const [resBoissons, resPlats] = await Promise.all([
        axios.get(`${StaticIP}api/vente/ventes-boisson-du-jour-caissier/${currentUser.id}`),
        axios.get(`${StaticIP}api/vente/ventes-plat-du-jour-caissier/${currentUser.id}`)
      ]);

      setBoissons(resBoissons.data.ventes || []);
      setTotal(resBoissons.data.totals ?? {
        salon: 0,
        valide: 0,
        annule: 0,
        enCours: 0
      });
      setPlats(resPlats.data.ventes || []);
      setStats({
        salon: resBoissons.data.totals.salon || 0,
        boissonsTotal: resBoissons.data.totals.valide || 0,
        platsTotal: resPlats.data.montantGlobal || 0,
        global: resPlats.data.montantGlobal_jour || 0
      });
    } catch (error) {
      console.error("Erreur lors du chargement du rapport", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentUser]);

  const imprimerXCaisse = () => {
    const win = window.open('', '_blank', 'width=330,height=800');
    
    const contenu = `
      <html>
        <head>
          <style>
            body { font-family: monospace; font-size: 12px; padding: 10px; width: 300px; }
            .center { text-align: center; }
            .bold { font-weight: bold; }
            .hr { border-bottom: 1px dashed black; margin: 10px 0; }
            .flex { display: flex; justify-content: space-between; }
            table { width: 100%; border-collapse: collapse; }
            th { text-align: left; border-bottom: 1px solid black; }
            .total-section { font-size: 14px; margin-top: 10px; border: 1px solid black; padding: 5px; }
          </style>
        </head>
        <body>
          <div class="center bold">RAPPORT X-CAISSE</div>
          <div class="center">${new Date().toLocaleString()}</div>
          <div class="hr"></div>
          <div>CAISSIER : ${currentUser?.nom || 'N/A'}</div>
          <div class="hr"></div>

          <div class="bold">SECTION : BOISSONS</div>
          <table>
            <thead><tr><th>Désig.</th><th>Qté</th><th>Total</th></tr></thead>
            <tbody>
              ${boissons.map(b => `
                <tr>
                  <td>${b["produit.designation"]}</td>
                  <td class="center">${b.quantiteTotale}</td>
                  <td style="text-align:right">${b.montantTotal.toLocaleString()}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="flex bold"><span>Sous-Total:</span><span>${stats.boissonsTotal.toLocaleString()} F</span></div>

          <div class="hr"></div>

          <div class="bold">SECTION : PLATS</div>
          <table>
            <thead><tr><th>Désig.</th><th>Qté</th><th>Total</th></tr></thead>
            <tbody>
              ${plats.map(p => `
                <tr>
                  <td>${p["produit.designation"]}</td>
                  <td class="center">${p.quantiteTotale}</td>
                  <td style="text-align:right">${p.montantTotal.toLocaleString()}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="flex bold"><span>Sous-Total:</span><span>${stats.platsTotal.toLocaleString()} F</span></div>
          
          <div class="hr"></div>
          <div class="flex bold"><span>Total Salon:</span><span>${stats.salon.toLocaleString()}  F</span></div>
                
          <div class="total-section">
            <div class="flex bold"><span>TOTAL DU JOUR:</span><span>${(stats.global + stats.salon).toLocaleString()} F</span></div>
          </div>
          <div class="hr"></div>
          <div class="total-section">
            <div class="flex bold"><span>TOTAL (Annulé):</span><span>${total.annule.toLocaleString()} F</span></div>
          </div>
          <div class="total-section">
            <div class="flex bold"><span>TOTAL (Non validé):</span><span>${total.enCours.toLocaleString()} F</span></div>
          </div>
          <br/><br/>
          <div class="center">Signature Caissier</div>
        </body>
      </html>
    `;

    win.document.write(contenu);
    win.document.close();
    win.onload = () => {
      win.print();
      win.close();
    };
  };

  return (
    <LayoutFastfood2>
            <BreadCrumb titre="Rapport XCAISSE" /> 
    <div className="card shadow-sm">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h5 className="mb-0">Récapitulatif de ma Caisse (X-Caisse)</h5>
        <button className="btn btn-primary" onClick={imprimerXCaisse} disabled={loading}>
          <i className="icofont-printer"></i> Imprimer X-Caisse
        </button>
      </div>
      <div className="card-body">
        {loading ? (
          <p className="text-center">Chargement des données...</p>
        ) : (
          <>
            <h6 className="fw-bold text-primary">Boissons</h6>
            <div className="table-responsive mb-4">
               <table className="table table-sm table-bordered">
                  <thead className="table-light">
                    <tr><th>Désignation</th><th>Qté</th><th>Montant</th></tr>
                  </thead>
                  <tbody>
                    {boissons.map((v, i) => (
                      <tr key={i}>
                        <td>{v["produit.designation"]}</td>
                        <td>{v.quantiteTotale}</td>
                        <td>{v.montantTotal.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td><b>Sous-total</b></td>
                      <td></td>
                      <td><b>{stats.boissonsTotal.toLocaleString()}</b></td>
                    </tr>
                  </tfoot>
               </table>
            </div>

            <h6 className="fw-bold text-success">Plats</h6>
            <div className="table-responsive">
               <table className="table table-sm table-bordered">
                  <thead className="table-light">
                    <tr><th>Désignation</th><th>Qté</th><th>Montant</th></tr>
                  </thead>
                  <tbody>
                    {plats.map((v, i) => (
                      <tr key={i}>
                        <td>{v["produit.designation"]}</td>
                        <td>{v.quantiteTotale}</td>
                        <td>{v.montantTotal.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td><b>Sous-total</b></td>
                      <td></td>
                      <td><b>{stats.platsTotal.toLocaleString()}</b></td>
                    </tr>
                    
                  </tfoot>
               </table>
            </div>
            <div className="alert alert-dark mt-3 d-flex justify-content-between">
              <strong>TOTAL SALON :</strong>
              <strong className="fs-5">{stats.salon.toLocaleString()} F</strong>
            </div>
            <div className="alert alert-success mt-3 d-flex justify-content-between">
              <strong>TOTAL GÉNÉRAL DU JOUR (Validées):</strong>
              <strong className="fs-5">{(stats.global+ stats.salon).toLocaleString()} F</strong>
            </div>
            <hr/>
            <div className="alert alert-danger mt-3 d-flex justify-content-between">
              <strong>TOTAL GÉNÉRAL DU JOUR (Annulées):</strong>
              <strong className="fs-5">{total.annule.toLocaleString()} F</strong>
            </div>
            <div className="alert alert-warning mt-3 d-flex justify-content-between">
              <strong>TOTAL GÉNÉRAL DU JOUR (Non validées):</strong>
              <strong className="fs-5">{total.enCours.toLocaleString()} F</strong>
            </div>
          </>
        )}
      </div>
    </div>
     </LayoutFastfood2>
  );
};

export default RapportXCaisse;