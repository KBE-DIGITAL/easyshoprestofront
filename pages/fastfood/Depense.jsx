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

const Depense = () => {
  const { currentUser } = useContext(AuthContext);

  const [caisseActive, setCaisseActive] = useState(null);
  const [depenses, setDepenses] = useState([]);

  // Formulaire nouvelle dépense
  const [montant, setMontant] = useState("");
  const [natureoperation, setNatureoperation] = useState("");
  const [beneficiaire, setBeneficiaire] = useState("");

  // Modal édition
  const [showModal, setShowModal] = useState(false);
  const [depenseActive, setDepenseActive] = useState(null);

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

  // Charger dépenses de la caisse
  const fetchDepenses = async () => {
    if (!caisseActive) return;
    try {
      const res = await axios.get(`${StaticIP}api/depense/mes-depenses/${currentUser.id}`);
      if (res.data.Status) setDepenses(res.data.Result);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCaisseActive();
  }, [currentUser]);

  useEffect(() => {
    if (caisseActive) fetchDepenses();
  }, [caisseActive]);

  /* ==============================
       ENREGISTRER NOUVELLE DÉPENSE
  ============================== */
  const handleSubmit = async () => {
    if (!caisseActive) {
      toast.error("Aucune caisse ouverte");
      return;
    }

    if (!montant || !natureoperation || !beneficiaire) {
      toast.error("Tous les champs sont obligatoires");
      return;
    }

    try {
const payload = {
  userid: currentUser.id,   // ✅ OBLIGATOIRE
  montant: Number(montant),
  natureoperation,
  beneficiaire,
};

      const res = await axios.post(`${StaticIP}api/depense/nouvelle`, payload);

      if (res.data.Status) {
        toast.success("Dépense enregistrée");
        setMontant("");
        setNatureoperation("");
        setBeneficiaire("");
        fetchDepenses();
      }
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de l'enregistrement");
    }
  };

  /* ==============================
       MODAL ÉDITION
  ============================== */
  const handleEdit = (depense) => {
    setDepenseActive(depense);
    setMontant(depense.montant);
    setNatureoperation(depense.natureoperation);
    setBeneficiaire(depense.beneficiaire);
    setShowModal(true);
  };

  const handleUpdate = async () => {
    if (!depenseActive) return;

    try {
      const payload = {
        montant: Number(montant),
        natureoperation,
        beneficiaire
      };

      const res = await axios.put(`${StaticIP}api/depense/modifier/${depenseActive.id}`, payload);

      if (res.data.Status) {
        toast.success("Dépense modifiée");
        setShowModal(false);
        setDepenseActive(null);
        setMontant("");
        setNatureoperation("");
        setBeneficiaire("");
        fetchDepenses();
      }
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la modification");
    }
  };

  /* ==============================
       SUPPRIMER DÉPENSE
  ============================== */
  const handleDelete = async (depenseId) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cette dépense ?")) return;

    try {
      const res = await axios.delete(`${StaticIP}api/depense/supprimer/${depenseId}`);
      if (res.data.Status) {
        toast.success("Dépense supprimée");
        fetchDepenses();
      }
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la suppression");
    }
  };

  return (
    <LayoutFastfood2>
      <BreadCrumb titre="Gestion des dépenses" />

      <div className="row g-3 mb-3">

        {/* Formulaire nouvelle dépense */}
        <div className="col-xl-4 col-lg-4">
          <div className="sticky-lg-top">
            <div className="card mb-3">
              <CardTitle title="Nouvelle dépense" />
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
                      <label className="form-label">Bénéficiaire</label>
                      <input
                        type="text"
                        className="form-control"
                        value={beneficiaire}
                        onChange={(e) => setBeneficiaire(e.target.value)}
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
            <CardTitle title="Historique des dépenses" />
            <div className="card-body">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Date</th>
                    <th>Nature</th>
                    <th>Bénéficiaire</th>
                    <th>Montant</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {depenses.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center">Aucune dépense</td>
                    </tr>
                  ) : (
                    depenses.map((d, i) => (
                      <tr key={d.id}>
                        <td>{i + 1}</td>
                        <td>{new Date(d.createdAt).toLocaleDateString()}</td>
                        <td>{d.natureoperation}</td>
                        <td>{d.beneficiaire}</td>
                        <td className="text-danger fw-bold">- {d.montant} FCFA</td>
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

      {/* Modal édition dépense */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Modifier la dépense</Modal.Title>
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
            <label className="form-label">Bénéficiaire</label>
            <input
              type="text"
              className="form-control"
              value={beneficiaire}
              onChange={(e) => setBeneficiaire(e.target.value)}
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

export default Depense;
