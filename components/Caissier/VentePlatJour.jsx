"use client";

import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { StaticIP } from "@/config/staticip";
import { AuthContext } from "@/context/authContext";

const VentePlatJour = () => {
  const [ventes, setVentes] = useState([]);
  const [montantGlobal, setMontantGlobal] = useState(0);
  const [montantGlobal_jour, setmontantGlobal_jour] = useState(0);

  const { currentUser } = useContext(AuthContext)
        const [userid, setuserId] = useState(null)
        useEffect(() => {
          if (currentUser) {
            setuserId(currentUser.id);
          }
        }, [currentUser]);

        useEffect(() => {
          if (userid) {
            axios.get(`${StaticIP}api/vente/ventes-plat-du-jour-caissier/${userid}`)
              .then(response => {
                setVentes(response.data.ventes);
                setMontantGlobal(response.data.montantGlobal);
                setmontantGlobal_jour(response.data.montantGlobal_jour);
              })
              .catch(error => {
                console.error("Erreur lors du chargement des ventes", error);
              });
          }
        }, [userid]);

  return (
    <div className="bg-white shadow-md rounded-lg">
      <table className="w-full border-collapse border border-gray-200">
        <thead>
          <tr className="bg-gray-100">
            <th className="border p-2 text-left">Désignation</th>
            <th className="border p-2 text-center">Quantité totale Vendue</th>
            <th className="border p-2 text-center">Montant total</th>
          </tr>
        </thead>
        <tbody>
          {ventes.length > 0 ? (
            ventes.map((vente, index) => (
              <tr key={index} className="border-b">
                <td className="border p-2">{vente["produit.designation"]} - {vente["produit.unite"]}</td>
                <td className="border p-2 text-center">{vente.quantiteTotale}</td>
                <td className="border p-2 text-center">{vente.montantTotal.toLocaleString()} </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="3" className="text-center p-4">Aucune vente enregistrée</td>
            </tr>
          )}
        </tbody>
        <tfoot>
          <tr className="bg-gray-200 font-bold">
            <td className="border p-2 text-right" colSpan="2"><b>Montant Total :</b></td>
            <td className="border p-2 text-center"><b>{montantGlobal.toLocaleString()}</b></td>
          </tr>
        </tfoot>
      </table>
      <br/>
          <br/>
      <div className="card">
          <div className="card-body">
          <table className="w-full border-collapse border border-gray-200">
        <tfoot>
          <tr className="bg-gray-200 font-bold">
            <td className="border p-2 text-right" colSpan="2"><b>Total des ventes du jour : Plats + Boissons </b></td>
            <td className="border p-2 text-center" style={{color:'red'}}><b>{montantGlobal_jour.toLocaleString()}</b></td>
          </tr>
        </tfoot>
      </table>
          </div>
      </div>
      
    </div>
  );
};

export default VentePlatJour;
