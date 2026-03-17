import React, { useState, useEffect, useContext } from "react";
import BreadCrumb from "@/components/BreadCrumb";
import CardTitle from "@/components/CardTitle";
import LayoutFastfood2 from "@/components/LayoutFastfood2";
import { AuthContext } from "@/context/authContext";
import { StaticIP } from "@/config/staticip";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import { Modal, Button } from "react-bootstrap";
import "react-toastify/dist/ReactToastify.css";

const Recette = () => {
  const { currentUser } = useContext(AuthContext);

  const [caisseActive, setCaisseActive] = useState(null);
  const [recettes, setrecettes] = useState([]);

  // Formulaire nouvelle recette
  const [montant, setMontant] = useState("");
  const [natureoperation, setNatureoperation] = useState("");
  const [provenance, setprovenance] = useState("");

  // Modal édition
  const [showModal, setShowModal] = useState(false);
  const [recetteActive, setrecetteActive] = useState(null);

  // Charger caisse active
  const fetchCaisseActive = async () => {
    try {
      const res = await axios.get(`${StaticIP}api/caisse/active/${currentUser.id}`);
      if (res.data.Status) setCaisseActive(res.data.Result);
      else setCaisseActive(null);
    } catch (err) {
      console.error(err);
      setCaisseActive(null);
    }
  };

  // Charger recettes de la caisse
  const fetchrecettes = async () => {
    if (!caisseActive) return;
    try {
      const res = await axios.get(`${StaticIP}api/recette/mes-recettes/${currentUser.id}`);
      if (res.data.Status) setrecettes(res.data.Result);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCaisseActive();
  }, [currentUser]);

  useEffect(() => {
    if (caisseActive) fetchrecettes();
  }, [caisseActive]);

  /* ==============================
       ENREGISTRER NOUVELLE recette
  ============================== */
  const handleSubmit = async () => {
    if (!caisseActive) {
      toast.error("Aucune caisse ouverte");
      return;
    }

    if (!montant || !natureoperation || !provenance) {
      toast.error("Tous les champs sont obligatoires");
      return;
    }

    try {
const payload = {
  userid: currentUser.id,   // ✅ OBLIGATOIRE
  montant: Number(montant),
  natureoperation,
  provenance,
};

      const res = await axios.post(`${StaticIP}api/recette/nouvelle`, payload);

      if (res.data.Status) {
        toast.success("recette enregistrée");
        setMontant("");
        setNatureoperation("");
        setprovenance("");
        fetchrecettes();
      }
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de l'enregistrement");
    }
  };

  /* ==============================
       MODAL ÉDITION
  ============================== */
  const handleEdit = (recette) => {
    setrecetteActive(recette);
    setMontant(recette.montant);
    setNatureoperation(recette.natureoperation);
    setprovenance(recette.provenance);
    setShowModal(true);
  };

  const handleUpdate = async () => {
    if (!recetteActive) return;

    try {
      const payload = {
        montant: Number(montant),
        natureoperation,
        provenance
      };

      const res = await axios.put(`${StaticIP}api/recette/modifier/${recetteActive.id}`, payload);

      if (res.data.Status) {
        toast.success("recette modifiée");
        setShowModal(false);
        setrecetteActive(null);
        setMontant("");
        setNatureoperation("");
        setprovenance("");
        fetchrecettes();
      }
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la modification");
    }
  };

  /* ==============================
       SUPPRIMER recette
  ============================== */
  const handleDelete = async (recetteId) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cette recette ?")) return;

    try {
      const res = await axios.delete(`${StaticIP}api/recette/supprimer/${recetteId}`);
      if (res.data.Status) {
        toast.success("recette supprimée");
        fetchrecettes();
      }
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la suppression");
    }
  };

  return (
    <LayoutFastfood2>
      <BreadCrumb titre="Gestion des recettes" />

      <div className="row g-3 mb-3">

        {/* Formulaire nouvelle recette */}
        <div className="col-xl-4 col-lg-4">
          <div className="sticky-lg-top">
            <div className="card mb-3">
              <CardTitle title="Nouvelle recette" />
              <div className="card-body">
                {!caisseActive ? (
                  <p className="text-danger">Aucune caisse ouverte pour ce user</p>
                ) : (
                  <>
                    <div className="mb-3">
                      <label className="form-label">Montant</label>
                      <input
                        type="number"
                        className="form-control"
                        value={montant}
                        onChange={(e) => setMontant(e.target.value)}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Nature de l'opération</label>
                      <input
                        type="text"
                        className="form-control"
                        value={natureoperation}
                        onChange={(e) => setNatureoperation(e.target.value)}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Provenance</label>
                      <input
                        type="text"
                        className="form-control"
                        value={provenance}
                        onChange={(e) => setprovenance(e.target.value)}
                      />
                    </div>
                    <Button variant="success" onClick={handleSubmit}>
                      Enregistrer
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Historique */}
        <div className="col-xl-8 col-lg-8">
          <div className="card">
            <CardTitle title="Historique des recettes" />
            <div className="card-body">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Date</th>
                    <th>Nature</th>
                    <th>Provenance</th>
                    <th>Montant</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recettes.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center">Aucune recette</td>
                    </tr>
                  ) : (
                    recettes.map((d, i) => (
                      <tr key={d.id}>
                        <td>{i + 1}</td>
                        <td>{new Date(d.createdAt).toLocaleDateString()}</td>
                        <td>{d.natureoperation}</td>
                        <td>{d.provenance}</td>
                        <td className="text-success fw-bold">+ {parseFloat(d.montant).toLocaleString()} F</td>
                        <td>
                          <Button size="sm" variant="primary" className="me-2" onClick={() => handleEdit(d)}>
                            Éditer
                          </Button>
                          <Button size="sm" variant="danger" onClick={() => handleDelete(d.id)}>
                            Supprimer
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>

      {/* Modal édition recette */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Modifier la recette</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-3">
            <label className="form-label">Montant</label>
            <input
              type="number"
              className="form-control"
              value={montant}
              onChange={(e) => setMontant(e.target.value)}
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Nature de l'opération</label>
            <input
              type="text"
              className="form-control"
              value={natureoperation}
              onChange={(e) => setNatureoperation(e.target.value)}
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Provenance</label>
            <input
              type="text"
              className="form-control"
              value={provenance}
              onChange={(e) => setprovenance(e.target.value)}
            />
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Annuler
          </Button>
          <Button variant="success" onClick={handleUpdate}>
            Enregistrer
          </Button>
        </Modal.Footer>
      </Modal>

      <ToastContainer />
    </LayoutFastfood2>
  );
};

export default Recette;
