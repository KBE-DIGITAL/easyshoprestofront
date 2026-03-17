"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { StaticIP } from "@/config/staticip";

export default function VentesTable({ type, dateDebut, dateFin }) {
  const [ventes, setVentes] = useState([]);
  const [totaux, setTotaux] = useState({ montantGlobal: 0, montantGlobal_periode: 0, reduction: 0 });

  useEffect(() => {
    const fetchVentes = async () => {
      try {
        const res = await axios.get(`${StaticIP}api/vente/ventes-du-jour/${type}`, {
          params: { dateDebut, dateFin }
        });
        setVentes(res.data.ventes);
        setTotaux({
          montantGlobal: res.data.montantGlobal,
          montantGlobal_periode: res.data.montantGlobal_periode,
          reduction: res.data.totalreductions
        });
      } catch (err) {
        console.error("Erreur récupération ventes :", err);
      }
    };

    if (dateDebut && dateFin) {
      fetchVentes();
    }
  }, [type, dateDebut, dateFin]);

  return (
    <div className="mb-4">
      <table className="table table-bordered table-striped">
        <thead>
          <tr>
            <th>Produit</th>
            <th>Qté</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {ventes.length > 0 ? (
            ventes.map((v, i) => (
              <tr key={i}>
                <td>{v["produit.designation"]}-{v["produit.unite"]}</td>
                <td>{v.quantiteTotale}</td>
                <td>{parseFloat(v.montantTotal).toLocaleString()}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" className="text-center">Aucune vente trouvée</td>
            </tr>
          )}
        </tbody>
      </table>

      <div>
        <hr/>
        <p><strong>Montant Global ({type}) :</strong> {totaux.montantGlobal.toLocaleString()} F</p>
        <hr/>
        {type=="Boisson" && 
        <>
          <p style={{color:'black'}}><strong>Montant Total de la période (Plat + Boissons):</strong> {totaux.montantGlobal_periode.toLocaleString()} F</p>
          <p style={{color:'black'}}>Réductions Total de la période : {totaux.reduction.toLocaleString()} F</p>
          <p style={{color:'red'}}><strong>Total après Réductions : {(totaux.montantGlobal_periode-totaux.reduction).toLocaleString()} F</strong></p>
        </>
        }
      </div>
    </div>
  );
}
