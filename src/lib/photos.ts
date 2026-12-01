import osteopathie from '../assets/soins/osteopathie.jpg';
import kinesitherapie from '../assets/soins/kinesitherapie.jpg';
import dietetique from '../assets/soins/dietetique.jpg';
import sophrologie from '../assets/soins/sophrologie.jpg';
import veranda from '../assets/cabinet/hero-veranda.jpg';
import salleAttente from '../assets/cabinet/salle-attente.jpg';
import entree from '../assets/cabinet/entree-plain-pied.jpg';
import ombresFeuilles from '../assets/cabinet/ombres-feuilles.jpg';
import conseilsFenetre from '../assets/cabinet/conseils-fenetre.jpg';

export const photosSoins = { osteopathie, kinesitherapie, dietetique, sophrologie } as const;

export const altSoins: Record<string, string> = {
  osteopathie: 'Des mains posées doucement sur le dos d’une patiente allongée',
  kinesitherapie: 'Un kinésithérapeute examine la jambe d’un patient allongé',
  dietetique: 'Un plateau de fruits frais sur le rebord d’une fenêtre lumineuse',
  sophrologie: 'Une femme se détend près d’une fenêtre, les yeux fermés, au soleil',
};

export const photosCabinet = { veranda, salleAttente, entree, ombresFeuilles, conseilsFenetre };

export const photoSoin = (id: string) => photosSoins[id as keyof typeof photosSoins];
