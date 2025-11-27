import React, { useState, useEffect } from 'react';

function App() {
  const [etudiants, setEtudiants] = useState([]);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ nom: '', prenom: '', age: '', filiere: '' });
  const [editId, setEditId] = useState(null);

  const API_URL = "http://localhost:8099/api/etudiants";
  const username = "admin";
  const password = "password";
  const authHeader = "Basic " + btoa(username + ":" + password);

  console.log("🔄 Démarrage de l'application");

  // Fonction fetch sécurisée
  const fetchSecure = async (url, options = {}) => {
    console.log("📡 Appel API:", url, options.method || 'GET');

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': authHeader,
          ...options.headers
        }
      });

      console.log("📨 Réponse status:", response.status);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return response;
    } catch (error) {
      console.error('❌ Erreur fetch:', error);
      throw error;
    }
  };

  // Charger données
  useEffect(() => {
    console.log("🎯 Chargement des étudiants...");

    fetchSecure(API_URL)
      .then(res => res.json())
      .then(data => {
        console.log("✅ Données reçues:", data);
        setEtudiants(data);
      })
      .catch(error => {
        console.error('💥 Erreur:', error);
        alert('Erreur de connexion: ' + error.message);
      });
  }, []);

  // Sauvegarder
  const save = async (e) => {
    e.preventDefault();

    try {
      if (editId) {
        // Modifier
        await fetchSecure(`${API_URL}/${editId}`, {
          method: 'PUT',
          body: JSON.stringify({ ...form, id: editId })
        });

        setEtudiants(etudiants.map(e => e.id === editId ? { ...form, id: editId } : e));
      } else {
        // Ajouter
        const nouveau = { ...form };
        await fetchSecure(API_URL, {
          method: 'POST',
          body: JSON.stringify(nouveau)
        });

        // Recharger depuis le serveur
        const response = await fetchSecure(API_URL);
        const data = await response.json();
        setEtudiants(data);
      }

      setForm({ nom: '', prenom: '', age: '', filiere: '' });
      setEditId(null);
      setShow(false);
    } catch (error) {
      console.error('Erreur sauvegarde:', error);
      alert('Erreur de sauvegarde: ' + error.message);
    }
  };

  // Modifier
  const edit = (etudiant) => {
    setForm(etudiant);
    setEditId(etudiant.id);
    setShow(true);
  };

  // Supprimer
  const remove = async (id) => {
    if (window.confirm('Supprimer cet étudiant ?')) {
      try {
        await fetchSecure(`${API_URL}/${id}`, { method: 'DELETE' });
        setEtudiants(etudiants.filter(e => e.id !== id));
      } catch (error) {
        console.error('Erreur suppression:', error);
        alert('Erreur de suppression: ' + error.message);
      }
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>🎓 Gestion des Étudiants - Spring Security</h1>
      <p style={{ color: 'green', fontWeight: 'bold' }}>
        🔐 Connecté en tant que: {username}
      </p>

      {!show && (
        <button onClick={() => setShow(true)} style={{
          background: '#28a745',
          color: 'white',
          padding: '10px 15px',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer'
        }}>
          ➕ Ajouter un étudiant
        </button>
      )}

      {show && (
        <div style={{ border: '1px solid #ccc', padding: '20px', margin: '10px 0', background: '#f9f9f9' }}>
          <h2>{editId ? '✏️ Modifier' : '➕ Ajouter'} un Étudiant</h2>
          <form onSubmit={save}>
            <div style={{ margin: '10px 0' }}>
              <input
                name="nom"
                value={form.nom}
                onChange={(e) => setForm({...form, nom: e.target.value})}
                placeholder="Nom"
                required
                style={{ padding: '8px', width: '200px', marginRight: '10px' }}
              />
            </div>
            <div style={{ margin: '10px 0' }}>
              <input
                name="prenom"
                value={form.prenom}
                onChange={(e) => setForm({...form, prenom: e.target.value})}
                placeholder="Prénom"
                required
                style={{ padding: '8px', width: '200px', marginRight: '10px' }}
              />
            </div>
            <div style={{ margin: '10px 0' }}>
              <input
                name="age"
                type="number"
                value={form.age}
                onChange={(e) => setForm({...form, age: e.target.value})}
                placeholder="Âge"
                required
                style={{ padding: '8px', width: '200px', marginRight: '10px' }}
              />
            </div>
            <div style={{ margin: '10px 0' }}>
              <input
                name="filiere"
                value={form.filiere}
                onChange={(e) => setForm({...form, filiere: e.target.value})}
                placeholder="Filière"
                required
                style={{ padding: '8px', width: '200px', marginRight: '10px' }}
              />
            </div>

            <button type="submit" style={{
              background: '#007bff',
              color: 'white',
              padding: '8px 15px',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              marginRight: '10px'
            }}>
              {editId ? '💾 Modifier' : '💾 Ajouter'}
            </button>
            <button type="button" onClick={() => setShow(false)} style={{
              background: '#6c757d',
              color: 'white',
              padding: '8px 15px',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}>
              ❌ Annuler
            </button>
          </form>
        </div>
      )}

      <h2>📋 Liste des Étudiants ({etudiants.length})</h2>

      {etudiants.length === 0 ? (
        <p>Aucun étudiant dans la liste</p>
      ) : (
        etudiants.map(etudiant => (
          <div key={etudiant.id} style={{
            border: '1px solid #eee',
            padding: '10px',
            margin: '5px 0',
            background: '#fff'
          }}>
            <strong>{etudiant.nom} {etudiant.prenom}</strong> - {etudiant.age} ans - {etudiant.filiere}
            <button onClick={() => edit(etudiant)} style={{
              background: '#ffc107',
              color: 'black',
              padding: '5px 10px',
              border: 'none',
              borderRadius: '3px',
              cursor: 'pointer',
              marginLeft: '10px'
            }}>
              ✏️ Modifier
            </button>
            <button onClick={() => remove(etudiant.id)} style={{
              background: '#dc3545',
              color: 'white',
              padding: '5px 10px',
              border: 'none',
              borderRadius: '3px',
              cursor: 'pointer',
              marginLeft: '5px'
            }}>
              🗑️ Supprimer
            </button>
          </div>
        ))
      )}
    </div>
  );
}

export default App;