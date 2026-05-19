-- Script SQL pour la création de la base de données de gestion des stages
-- Noms des tables et colonnes en français

-- Table: Utilisateur
CREATE TABLE Utilisateur (
    id_utilisateur INT AUTO_INCREMENT PRIMARY KEY,
    courriel VARCHAR(255) UNIQUE NOT NULL,
    mot_de_passe_hache VARCHAR(255) NOT NULL,
    role ENUM('Étudiant', 'Entreprise', 'Chef_Departement', 'Admin') NOT NULL,
    cree_le DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    mis_a_jour_le DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
);

-- Table: Établissement
CREATE TABLE Établissement (
    id_etablissement INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(255) UNIQUE NOT NULL,
    adresse VARCHAR(255),
    url_site_web VARCHAR(255)
);

-- Table: Département
CREATE TABLE Département (
    id_departement INT AUTO_INCREMENT PRIMARY KEY,
    id_etablissement INT NOT NULL,
    nom VARCHAR(255) NOT NULL,
    FOREIGN KEY (id_etablissement) REFERENCES Établissement(id_etablissement) ON DELETE CASCADE,
    UNIQUE (nom, id_etablissement)
);

-- Table: Étudiant
CREATE TABLE Étudiant (
    id_etudiant INT AUTO_INCREMENT PRIMARY KEY,
    id_utilisateur INT UNIQUE NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    nom_famille VARCHAR(100) NOT NULL,
    date_naissance DATE,
    numero_telephone VARCHAR(20),
    adresse VARCHAR(255),
    url_cv VARCHAR(255),
    url_lettre_motivation VARCHAR(255),
    id_departement INT,
    niveau_academique VARCHAR(50),
    FOREIGN KEY (id_utilisateur) REFERENCES Utilisateur(id_utilisateur) ON DELETE CASCADE,
    FOREIGN KEY (id_departement) REFERENCES Département(id_departement) ON DELETE SET NULL
);

-- Table: Entreprise
CREATE TABLE Entreprise (
    id_entreprise INT AUTO_INCREMENT PRIMARY KEY,
    id_utilisateur INT UNIQUE NOT NULL,
    nom VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    adresse VARCHAR(255),
    numero_telephone VARCHAR(20),
    url_site_web VARCHAR(255),
    nom_personne_contact VARCHAR(255),
    courriel_personne_contact VARCHAR(255),
    FOREIGN KEY (id_utilisateur) REFERENCES Utilisateur(id_utilisateur) ON DELETE CASCADE
);

-- Table: Chef_de_Département
CREATE TABLE Chef_de_Département (
    id_chef_departement INT AUTO_INCREMENT PRIMARY KEY,
    id_utilisateur INT UNIQUE NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    nom_famille VARCHAR(100) NOT NULL,
    id_departement INT NOT NULL,
    FOREIGN KEY (id_utilisateur) REFERENCES Utilisateur(id_utilisateur) ON DELETE CASCADE,
    FOREIGN KEY (id_departement) REFERENCES Département(id_departement) ON DELETE RESTRICT
);

-- Table: Offre_de_Stage
CREATE TABLE Offre_de_Stage (
    id_offre INT AUTO_INCREMENT PRIMARY KEY,
    id_entreprise INT NOT NULL,
    titre VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    exigences TEXT,
    date_debut DATE NOT NULL,
    date_fin DATE NOT NULL,
    duree_semaines INT,
    localisation VARCHAR(255) NOT NULL,
    gratification DECIMAL(10, 2),
    places_disponibles INT DEFAULT 1 NOT NULL,
    publie_le DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    statut ENUM('Active', 'Fermée', 'Archivée') DEFAULT 'Active' NOT NULL,
    FOREIGN KEY (id_entreprise) REFERENCES Entreprise(id_entreprise) ON DELETE CASCADE
);

-- Table: Candidature
CREATE TABLE Candidature (
    id_candidature INT AUTO_INCREMENT PRIMARY KEY,
    id_etudiant INT NOT NULL,
    id_offre INT NOT NULL,
    postule_le DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    statut ENUM('En_attente', 'Acceptée', 'Refusée', 'Retirée') DEFAULT 'En_attente' NOT NULL,
    texte_lettre_motivation TEXT,
    FOREIGN KEY (id_etudiant) REFERENCES Étudiant(id_etudiant) ON DELETE CASCADE,
    FOREIGN KEY (id_offre) REFERENCES Offre_de_Stage(id_offre) ON DELETE CASCADE,
    UNIQUE (id_etudiant, id_offre)
);

-- Table: Convention_de_Stage
CREATE TABLE Convention_de_Stage (
    id_convention INT AUTO_INCREMENT PRIMARY KEY,
    id_candidature INT UNIQUE NOT NULL,
    url_fichier VARCHAR(255) NOT NULL,
    statut ENUM('En_attente_validation', 'Validée', 'Refusée') DEFAULT 'En_attente_validation' NOT NULL,
    valide_par_chef_departement_id INT,
    date_validation DATETIME,
    signe_par_etudiant_le DATETIME,
    signe_par_entreprise_le DATETIME,
    FOREIGN KEY (id_candidature) REFERENCES Candidature(id_candidature) ON DELETE CASCADE,
    FOREIGN KEY (valide_par_chef_departement_id) REFERENCES Chef_de_Département(id_chef_departement) ON DELETE SET NULL
);

-- Table: Rapport_de_Stage
CREATE TABLE Rapport_de_Stage (
    id_rapport INT AUTO_INCREMENT PRIMARY KEY,
    id_etudiant INT NOT NULL,
    id_offre INT NOT NULL,
    url_fichier VARCHAR(255) NOT NULL,
    soumis_le DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    note DECIMAL(4, 2),
    FOREIGN KEY (id_etudiant) REFERENCES Étudiant(id_etudiant) ON DELETE CASCADE,
    FOREIGN KEY (id_offre) REFERENCES Offre_de_Stage(id_offre) ON DELETE CASCADE,
    UNIQUE (id_etudiant, id_offre)
);

-- Table: Évaluation_de_Stage
CREATE TABLE Évaluation_de_Stage (
    id_evaluation INT AUTO_INCREMENT PRIMARY KEY,
    id_candidature INT UNIQUE NOT NULL,
    id_entreprise INT NOT NULL,
    id_etudiant INT NOT NULL,
    note_globale DECIMAL(4, 2),
    commentaires TEXT,
    evalue_le DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    FOREIGN KEY (id_candidature) REFERENCES Candidature(id_candidature) ON DELETE CASCADE,
    FOREIGN KEY (id_entreprise) REFERENCES Entreprise(id_entreprise) ON DELETE CASCADE,
    FOREIGN KEY (id_etudiant) REFERENCES Étudiant(id_etudiant) ON DELETE CASCADE
);