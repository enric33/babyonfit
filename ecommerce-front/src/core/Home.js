import React from 'react';
import Layout from './Layout';

const Home = () => {
    return (
        <Layout className="container-fluid">
            <div className="home-presentation">
                {/* Logo y Texto Section - Layout de dos columnas */}
                <div className="hero-section home-intro-section">
                    <div className="row align-items-center">
                        <div className="col-12 col-lg-6">
                            <div className="logo-section">
                                <img src="/babyonfit.png" alt="BabyOnFit Logo" className="home-logo" />
                            </div>
                        </div>
                        <div className="col-12 col-lg-6">
                            <div className="hero-content">
                                <h1 className="hero-title">Sobre mí</h1>
                                <div className="hero-description">
                            <p>Desde pequeña, el deporte ha formado parte esencial de mi vida. Estudié la carrera de Danza Clásica, lo que me permitió desarrollar una profunda comprensión del movimiento, la postura y la conexión cuerpo–mente. Y desde hace más de 16 años mi dedicación ha sido el trabajo de fuerza combinando etapas con triatlón, running…</p>
                            
                            <p>Tras mis dos embarazos, experimenté de primera mano el escaso conocimiento que existía sobre el entrenamiento seguro y eficaz durante el embarazo y el post parto. Esa vivencia personal despertó en mí una gran motivación por formarme y ayudar a otras mujeres a vivir esta etapa con fuerza, confianza y bienestar. Decidí entonces especializarme y realicé dos másteres en Entrenamiento durante el Embarazo, Post Parto y Suelo Pélvico, adquiriendo una visión integral del cuerpo femenino y su evolución a lo largo de las distintas etapas de la vida.</p>
                            
                            <p>De esa pasión nació "<span translate="no">BabyOnFit</span>", un proyecto dedicado al entrenamiento consciente y adaptado a la mujer, con el objetivo de acompañarla desde el embarazo hasta la recuperación post parto, siempre priorizando la salud, la fuerza y el bienestar.</p>
                            
                            <p>He trabajado en diferentes estudios de la ciudad de Valencia, impartiendo clases grupales y ofreciendo servicios de entrenamiento personal a domicilio.</p>
                            
                            <p>Actualmente, combino mis entrenamientos en el estudio y online con el proceso de búsqueda de un local propio en Valencia, donde abriré un estudio especializado exclusivamente en el entrenamiento de la mujer, un espacio diseñado para ofrecer atención personalizada y profesional en todas las etapas de su vida, especialmente en el embarazo y post parto.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* EMBARAZO Section */}
                <div className="features-section">
                    <div className="feature-card">
                        <h2 className="feature-card-title">EMBARAZO</h2>
                        <p className="feature-card-description">
                            Sesiones especializadas y adaptadas a cada momento de tu embarazo para que lo vivas de manera única y saludable.
                        </p><br></br>
                        <ul className="feature-card-list">
                            <li>Entrena durante todo el embarazo con nosotros, practica desde el inicio al final de la gestación.</li>
                            <li>Ejercicio adaptado a tus necesidades, respetando tu suelo pélvico y faja abdominal.</li>
                            <li>Combinación de ejercicios de fuerza, y de movilidad.</li>
                            <li>Coach <span translate="no">BabyOnFit</span> especialista en embarazo y posparto, disponible para resolver todas tus dudas.</li>
                            <li>Seguimos las recomendaciones más actualizadas del American College of Obstetricians and Gynecologists (ACOG).</li>
                        </ul>
                    </div>
                </div>

                {/* POSPARTO Section */}
                <div className="cta-section">
                    <div className="cta-content">
                        <h2 className="feature-card-title">POSPARTO</h2>
                        <p className="feature-card-description">
                            Sesiones especializadas para cuidarte en esta etapa y tener una mejor recuperación posparto, es necesario para ti y para tu bebé.
                        </p>
                        <ul className="feature-card-list">
                            <li>Entrena a partir de la segunda semana de postparto con nosotras siempre y cuando te encuentres bien, la lactancia esté establecida y te apetezca empezar a mover el cuerpo suave y respetuosamente. Siempre con el ok de tu médico.</li>
                            <li>Ejercicios adaptados según el tipo de parto.</li>
                            <li>Recupera tu faja abdominal y suelo pélvico de forma respetuosa.</li>
                            <li>Combinación de ejercicios de fuerza con movilidad y suelo pélvico.</li>
                            <li>Coach de <span translate="no">BabyOnFit</span> especialista en posparto disponible para resolver todas tus dudas.</li>
                        </ul>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Home;
