import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from "recharts";
import { StaticIP } from "@/config/staticip";
import LayoutFastfood2 from '@/components/LayoutFastfood2';

const DashboardPromoteur = () => {
  const today = new Date().toISOString().split("T")[0];

  const [dateDebut, setDateDebut] = useState(today);
  const [dateFin, setDateFin] = useState(today);
  const [emplacementId, setEmplacementId] = useState("");
  const [emplacements, setEmplacements] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  // 🔹 Charger emplacements
  const chargerEmplacements = async () => {
    const res = await axios.get(`${StaticIP}api/emplacement/liste`);
    setEmplacements(res.data.Result || []);
  };

  // 🔹 Charger dashboard
  const chargerDashboard = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${StaticIP}api/caisse/dashboardPromoteur`, {
        params: { dateDebut, dateFin, emplacementId }
      });
      setStats(res.data.Result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    chargerEmplacements();
  }, []);

  useEffect(() => {
    chargerDashboard();
  }, [dateDebut, dateFin, emplacementId]);

  const COLORS = ["#28a745", "#007bff", "#ffc107", "#dc3545", "#17a2b8"];

  if (!stats) return <div className="p-6">Chargement...</div>;



  return (
    <LayoutFastfood2>
      {/* 🔥 FILTRES */}
      <div className="container-xxl">
      <div className="card">
        <div className="card-header py-3">
        <div className="row g-3 align-items-center">
            
            <div className="col-md-2">
                <label className="form-label">Emplacement<font color="red">*</font></label>
                <select class="form-control"
                    value={emplacementId}
                    onChange={(e) => setEmplacementId(e.target.value)}
                >
                    <option value="">Tous</option>
                    {emplacements.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                        {emp.nom}
                    </option>
                    ))}
                </select>
            </div>
            <div className="col-md-3">
                <label className="form-label">Date début</label>
                <input class="form-control" type="date"
                    value={dateDebut}
                    onChange={(e) => setDateDebut(e.target.value)} 
                />
            </div>
            <div className="col-md-3">
                <label className="form-label">Date début</label>
                <input class="form-control" type="date"
                    value={dateFin}
                    onChange={(e) => setDateFin(e.target.value)}
                />
            </div>
            <div className="col-md-3" style={{marginTop: '40px'}}>
                <button
                    onClick={chargerDashboard}
                    className="btn btn-primary"
                    > <i className="icofont-search"></i> Filtrer </button>
            </div>
            </div>
        </div>
        </div>
      {/* 🔥 CARDS */}
      <div class="card mt-3">
      <div class="card-header">
            <h6><b><i className="icofont-chart-histogram"></i></b> Statistiques globales de la période --- <b>Total Net réalisé :</b>&nbsp;&nbsp;
            
                <b>
                {(() => {
                    const totalVente = Number(stats.totalVentes) || 0;
                    const totalRecette = Number(stats.totalRecettes) || 0;
                    const totalDepense = Number(stats.totalDepenses) || 0;
                    const trealise = totalVente + totalRecette - totalDepense;
                    return (
                        <b>
                        {trealise.toLocaleString()} F
                        </b>
                    );
                    })()}
                </b>
                &nbsp;&nbsp;
                --- Détails <i className="icofont-hand-down"></i>
            
            </h6>
        </div>
      <div class="card-body">
      <div className="row g-3 align-items-center">
        <div class="col">
            <div class="alert-success alert mb-0">
                <div class="d-flex align-items-center">
                    <div class="avatar rounded no-thumbnail bg-success text-light"><i class="fa fa-dollar fa-lg"></i></div>
                    <div class="flex-fill ms-3 text-truncate">
                        <div class="h6 mb-0">CA Total</div>
                        <span class="bold"><b>{parseFloat(stats.totalVentes).toLocaleString()} F</b></span>
                    </div>
                </div>
            </div>
        </div>
        <div class="col">
            <div class="alert-light alert mb-0">
                <div class="d-flex align-items-center">
                    <div class="avatar rounded no-thumbnail bg-black text-black"><i class="fa fa-dollar fa-lg"></i></div>
                    <div class="flex-fill ms-3 text-truncate">
                        <div class="h6 mb-0">Autres recettes</div>
                        <span class="bold"><b>{parseFloat(stats.totalRecettes).toLocaleString()} F</b></span>
                    </div>
                </div>
            </div>
        </div>
        <div class="col">
            <div class="alert-info alert mb-0">
                <div class="d-flex align-items-center">
                    <div class="avatar rounded no-thumbnail bg-info text-light"><i class="fa fa-dollar fa-lg"></i></div>
                    <div class="flex-fill ms-3 text-truncate">
                        <div class="h6 mb-0">Total Offert</div>
                        <span class="small"><b>{parseFloat(stats.totalOffert).toLocaleString()} F ({stats.totalHorsPeriode})</b></span>
                    </div>
                </div>
            </div>
        </div>
        <div class="col">
            <div class="alert-warning alert mb-0">
                <div class="d-flex align-items-center">
                    <div class="avatar rounded no-thumbnail bg-warning text-light"><i class="fa fa-dollar fa-lg"></i></div>
                    <div class="flex-fill ms-3 text-truncate">
                        <div class="h6 mb-0">Total en cours(Créances)</div>
                        <span class="small"><b>{parseFloat(stats.totalEnCours).toLocaleString()} F</b></span>
                    </div>
                </div>
            </div>
        </div>
        <div class="col">
            <div class="alert-danger alert mb-0">
                <div class="d-flex align-items-center">
                    <div class="avatar rounded no-thumbnail bg-danger text-light"><i class="fa fa-dollar fa-lg"></i></div>
                    <div class="flex-fill ms-3 text-truncate">
                        <div class="h6 mb-0">Total dépenses</div>
                        <span class="small"><b>{parseFloat(stats.totalDepenses).toLocaleString()} F</b></span>
                    </div>
                </div>
            </div>
        </div>
        </div>     
    </div>
    </div>
          {/* ------------------- CAISSE EN COURS ------------------- */}
          <div className="row">
            <div className="col-md-12 mt-2" style={{color:"#ebd319ff"}}>
                <b><i className="icofont-pay"></i> Caisses en cours ouvertes</b>
            </div>
            </div>
      {stats.caissesOuvertes.map((caisse, i) => (
      <div className="card mt-3" key={i}>
        <div class="card-header">
            <h6 style={{color:"#000"}}>Caisse de : {caisse.user?.nom}  --- Fonds de caisse <b>{parseFloat(caisse.solde_initial).toLocaleString()} F</b></h6>
        </div>
        <div class="card-body">
        <div className="row">
            <div className="col-md-3 mt-2" >
                <div class="alert-success alert mb-0">
                    <div class="d-flex align-items-center">
                        <div class="avatar rounded no-thumbnail bg-success text-light"><i class="fa fa-dollar fa-lg"></i></div>
                        <div class="flex-fill ms-3 text-truncate">
                            <div class="h6 mb-0">Total CA encaissé</div>
                            <span class="small"><b>{parseFloat(caisse.total_vente).toLocaleString()} F</b></span>
                        </div>
                    </div>
                </div>
            </div>
            <div className="col-md-3 mt-2" >
                <div class="alert-info alert mb-0">
                    <div class="d-flex align-items-center">
                        <div class="avatar rounded no-thumbnail bg-info text-light"><i class="fa fa-dollar fa-lg"></i></div>
                        <div class="flex-fill ms-3 text-truncate">
                            <div class="h6 mb-0">Total Autres recettes</div>
                            <span class="small"><b>{parseFloat(caisse.total_recette).toLocaleString()} F</b></span>
                        </div>
                    </div>
                </div>
            </div>
            <div className="col-md-3 mt-2" >
                <div class="alert-danger alert mb-0">
                    <div class="d-flex align-items-center">
                        <div class="avatar rounded no-thumbnail bg-danger text-light"><i class="fa fa-dollar fa-lg"></i></div>
                        <div class="flex-fill ms-3 text-truncate">
                            <div class="h6 mb-0">Total Dépense</div>
                            <span class="small"><b>{parseFloat(caisse.total_sortie).toLocaleString()} F</b></span>
                        </div>
                    </div>
                </div>
            </div>
            <div className="col-md-3 mt-2" >
                <div class="alert-warning alert mb-0">
                    <div class="d-flex align-items-center">
                        <div class="avatar rounded no-thumbnail bg-warning text-light"><i class="fa fa-dollar fa-lg"></i></div>
                        <div class="flex-fill ms-3 text-truncate">
                            <div class="h6 mb-0">Solde théorique caisse</div>
                            <span class="small">
                                <b>
                                {(() => {
                                    const soldeInitial = Number(caisse.solde_initial) || 0;
                                    const totalVente = Number(caisse.total_vente) || 0;
                                    const totalRecette = Number(caisse.total_recette) || 0;
                                    const totalSortie = Number(caisse.total_sortie) || 0;
                                    const soldeTheorique =
                                    soldeInitial + totalVente + totalRecette - totalSortie;
                                    return (
                                        <b>
                                        {soldeTheorique.toLocaleString()} F
                                        </b>
                                    );
                                    })()}
                                </b>
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>
      </div>
      ))}
      {/* 🔥 GRAPHIQUES */}
      <div className="row g-3 align-items-center mt-3">
        <div className='col-md-5 mt-2'>
          <div className="card">
                <div class="card-header">
                    <h6><b>Total encaissé par moyen de paiement </b></h6>
                </div>
                <div class="card-body">
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                        <Pie
                            data={stats.moyensPaiement}
                            dataKey="total"
                            nameKey="libelle"
                            outerRadius={100}
                            label
                        >
                            {stats.moyensPaiement.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

            </div>
          
        </div>

        <div className='col-md-7 mt-2'>
          <div className="card">
                <div class="card-header">
                    <h6><b>Ventes journalières</b></h6>
                </div>
                <div class="card-body">
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={stats.ventesParJour}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="total" />
                    </LineChart>
                </ResponsiveContainer>
                </div>
            </div>
      </div>
      </div>
      {/* ------------------- CLASSEMENT EMPLACEMENTS ------------------- */}
      <div className="row">
        {stats.classementEmplacements.map((emp, i) => (
          <div className="col-md-3 mt-2" key={i}>
            <div className="card">
              <div className="card-header">
                <h6 className="text-center">{i+1} : {emp.nom}</h6>
              </div>
              <div className="card-body">
                <div className="text-center">CA Total réalisé : {emp.total.toLocaleString()} F</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ------------------- TOP CAISSIERS ------------------- */}
      <div className="row mt-3" hidden>
        
        {stats.topCaissiers.map((c, i) => (
          <div className="col-md-3" key={i}>
            <div className="card">
              <div className="card-header">
                <h6>{c.nom}</h6>
              </div>
              <div className="card-body">
                <div className="h5">{c.total.toLocaleString()} F</div>
              </div>
            </div>
          </div>
        ))}
      </div>
      </div>
    </LayoutFastfood2>
  );
};

export default DashboardPromoteur;
