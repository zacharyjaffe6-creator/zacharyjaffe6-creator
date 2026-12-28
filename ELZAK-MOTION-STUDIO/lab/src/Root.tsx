import React from 'react';
import {Composition} from 'remotion';
import {TestGsap} from './tests/TestGsap';
import {TestVerre} from './tests/TestVerre';
import {FORMAT} from '../../presets/brand';
import {StyleframesDevZachary} from '../../projects/dev-zachary/Styleframes';
import {FilmDevZachary, FILM as FILM_DZ} from '../../projects/dev-zachary/Film';
import {FilmDevZachary2, FILM2 as FILM_DZ2} from '../../projects/dev-zachary/Film2';
import {FilmDevZachary3, FILM3 as FILM_DZ3} from '../../projects/dev-zachary/Film3';
import {FilmDevZachary4, FILM4 as FILM_DZ4} from '../../projects/dev-zachary/Film4';
import {FilmDevZachary5, FILM5 as FILM_DZ5} from '../../projects/dev-zachary/Film5';
import {FilmDevZachary6, FILM6 as FILM_DZ6} from '../../projects/dev-zachary/Film6';
import {FilmDevZachary7, FILM7 as FILM_DZ7} from '../../projects/dev-zachary/Film7';
import {FilmPasQueDuCode, FILM as FILM_PQC} from '../../projects/pas-que-du-code/Film';
import {FilmPasQueDuCode2, FILM2 as FILM_PQC2} from '../../projects/pas-que-du-code/Film2';
import {FilmPasQueDuCode3, FILM3 as FILM_PQC3} from '../../projects/pas-que-du-code/Film3';
import {FilmPasQueDuCode4, FILM4 as FILM_PQC4} from '../../projects/pas-que-du-code/Film4';
import {TestPilules, TEST_PILULES} from '../../projects/test-pilules/Test';
import {TestMots, TEST_MOTS} from '../../projects/test-mots/Test';
import {FilmArpitElzak, FilmArpitElzakMuet, FILM as FILM_AE} from '../../projects/arpit-elzak/Film';
import {FilmStudioElzak, FilmStudioElzakBrouillon, FILM_SE} from '../../projects/studio-elzak/Film';
import {FilmStudioElzak2, FilmStudioElzakBrouillon2} from '../../projects/studio-elzak/Film2';
import {FilmConnectElzak, FilmConnectElzakBrouillon, FILM_CE} from '../../projects/connect-elzak/Film';
import {FilmConnectElzak2, FilmConnectElzakBrouillon2, FILM_CE2} from '../../projects/connect-elzak/Film2';
import {FilmConnectElzak3, FilmConnectElzakBrouillon3, FILM_CE3} from '../../projects/connect-elzak/Film3';
import {FilmOrdiElzak, FilmOrdiElzakBrouillon, FILM_OE} from '../../projects/ordi-elzak/Film';
import {FilmMessagesElzak, FilmMessagesElzakBrouillon, FILM_ME} from '../../projects/messages-elzak/Film';
import {FilmMessagesElzak2, FilmMessagesElzak2Brouillon} from '../../projects/messages-elzak/Film2';
import {FilmMessagesElzak3, FilmMessagesElzak3Brouillon} from '../../projects/messages-elzak/Film3';
import {FilmCompilSites, FILM_CS} from '../../projects/compil-sites/Film';
import {FilmCompilSites2, FILM_CS2} from '../../projects/compil-sites/Film2';
import {FilmAgenceElzak, FILM_AG} from '../../projects/agence-elzak/Film';
import {FilmAgenceElzak2, FILM_AG2} from '../../projects/agence-elzak/Film2';
import {FilmAgenceElzak3, FILM_AG3} from '../../projects/agence-elzak/Film3';
import {TestVille} from '../../projects/uber-elzak/TestVille';
import {FilmUberElzak, FilmUberElzakMuet, FILM_UE} from '../../projects/uber-elzak/Film';
import {FilmUberElzak2, FilmUberElzak2Muet, FILM_UE2} from '../../projects/uber-elzak/Film2';
import {FilmUberElzak3, FilmUberElzak3Muet, FILM_UE3} from '../../projects/uber-elzak/Film3';
import {FilmUberElzak4, FilmUberElzak4Muet, FILM_UE4} from '../../projects/uber-elzak/Film4';
import {FilmUberElzak5, FilmUberElzak5Muet, FILM_UE5} from '../../projects/uber-elzak/Film5';
import {DemoVerre, DEMO as DEMO_VERRE} from '../../projects/surmesure-elzak/v2/ObjetVerre';
import {Film as FilmSurMesure, FILM_SM} from '../../projects/surmesure-elzak/film/anim/Film';
import {Film as FilmSurMesureFinal} from '../../projects/surmesure-elzak/film/final/Film';
import {Film as FilmSurMesureT2} from '../../projects/surmesure-elzak/film/final/Film2';
import {DemoVerre3, DEMO3 as DEMO_VERRE3} from '../../projects/surmesure-elzak/v3/ObjetVerre3';
import {FilmAgenceElzak4, FILM_AG4} from '../../projects/agence-elzak/Film4';
import {FilmWidgetsElzak, FilmWidgetsElzakBrouillon, FILM_WE} from '../../projects/widgets-elzak/Film';
import {FilmSuisElzak, FilmSuisElzakBrouillon, FILM_SU} from '../../projects/suis-elzak/Film';
import {FilmRideflow, FilmRideflowBrouillon, FILM_RF} from '../../projects/rideflow-elzak/Film';
import {FilmSuisElzak2, FilmSuisElzak2Brouillon, FILM_SU2} from '../../projects/suis-elzak/Film2';
import {FilmArpitElzak2, FilmArpitElzakMuet2} from '../../projects/arpit-elzak/Film2';
import {FilmPubGestes, FilmPubGestesMuet, FILM as FILM_PG} from '../../projects/pub-gestes/Film';

// Compositions de TEST uniquement (pas de pub ici). Les productions vont dans ../projects/<nom>/.
export const Root: React.FC = () => (
  <>
    <Composition id="Test-Gsap" component={TestGsap} durationInFrames={90} fps={FORMAT.fps} width={FORMAT.w} height={FORMAT.h} />
    <Composition id="Test-Verre" component={TestVerre} durationInFrames={60} fps={FORMAT.fps} width={FORMAT.w} height={FORMAT.h} />
    <StyleframesDevZachary />
    <Composition id="DZ-Film" component={FilmDevZachary} durationInFrames={Math.round(FILM_DZ.duree * FILM_DZ.fps)} fps={FILM_DZ.fps} width={FILM_DZ.w} height={FILM_DZ.h} />
    <Composition id="DZ-Film2" component={FilmDevZachary2} durationInFrames={Math.round(FILM_DZ2.duree * FILM_DZ2.fps)} fps={FILM_DZ2.fps} width={FILM_DZ2.w} height={FILM_DZ2.h} />
    <Composition id="DZ-Film3" component={FilmDevZachary3} durationInFrames={Math.round(FILM_DZ3.duree * FILM_DZ3.fps)} fps={FILM_DZ3.fps} width={FILM_DZ3.w} height={FILM_DZ3.h} />
    <Composition id="DZ-Film4" component={FilmDevZachary4} durationInFrames={Math.round(FILM_DZ4.duree * FILM_DZ4.fps)} fps={FILM_DZ4.fps} width={FILM_DZ4.w} height={FILM_DZ4.h} />
    <Composition id="DZ-Film5" component={FilmDevZachary5} durationInFrames={Math.round(FILM_DZ5.duree * FILM_DZ5.fps)} fps={FILM_DZ5.fps} width={FILM_DZ5.w} height={FILM_DZ5.h} />
    <Composition id="DZ-Film6" component={FilmDevZachary6} durationInFrames={Math.round(FILM_DZ6.duree * FILM_DZ6.fps)} fps={FILM_DZ6.fps} width={FILM_DZ6.w} height={FILM_DZ6.h} />
    <Composition id="DZ-Film7" component={FilmDevZachary7} durationInFrames={Math.round(FILM_DZ7.duree * FILM_DZ7.fps)} fps={FILM_DZ7.fps} width={FILM_DZ7.w} height={FILM_DZ7.h} />
    <Composition id="PQC-Film" component={FilmPasQueDuCode} durationInFrames={Math.round(FILM_PQC.duree * FILM_PQC.fps)} fps={FILM_PQC.fps} width={FILM_PQC.w} height={FILM_PQC.h} />
    <Composition id="PQC-Film2" component={FilmPasQueDuCode2} durationInFrames={Math.round(FILM_PQC2.duree * FILM_PQC2.fps)} fps={FILM_PQC2.fps} width={FILM_PQC2.w} height={FILM_PQC2.h} />
    <Composition id="PQC-Film3" component={FilmPasQueDuCode3} durationInFrames={Math.round(FILM_PQC3.duree * FILM_PQC3.fps)} fps={FILM_PQC3.fps} width={FILM_PQC3.w} height={FILM_PQC3.h} />
    <Composition id="PQC-Film4" component={FilmPasQueDuCode4} durationInFrames={Math.round(FILM_PQC4.duree * FILM_PQC4.fps)} fps={FILM_PQC4.fps} width={FILM_PQC4.w} height={FILM_PQC4.h} />
    <Composition id="TM-Pilules" component={TestPilules} durationInFrames={Math.round(TEST_PILULES.duree * TEST_PILULES.fps)} fps={TEST_PILULES.fps} width={TEST_PILULES.w} height={TEST_PILULES.h} />
    <Composition id="AE-Film" component={FilmArpitElzak} durationInFrames={Math.round(FILM_AE.duree * FILM_AE.fps)} fps={FILM_AE.fps} width={FILM_AE.w} height={FILM_AE.h} />
    <Composition id="AE-Muet" component={FilmArpitElzakMuet} durationInFrames={Math.round(FILM_AE.duree * FILM_AE.fps)} fps={FILM_AE.fps} width={FILM_AE.w} height={FILM_AE.h} />
    <Composition id="AE-Film2" component={FilmArpitElzak2} durationInFrames={Math.round(FILM_AE.duree * FILM_AE.fps)} fps={FILM_AE.fps} width={FILM_AE.w} height={FILM_AE.h} />
    <Composition id="AE-Muet2" component={FilmArpitElzakMuet2} durationInFrames={Math.round(FILM_AE.duree * FILM_AE.fps)} fps={FILM_AE.fps} width={FILM_AE.w} height={FILM_AE.h} />
    <Composition id="SE-Film" component={FilmStudioElzak} durationInFrames={Math.round(FILM_SE.duree * FILM_SE.fps)} fps={FILM_SE.fps} width={FILM_SE.w} height={FILM_SE.h} />
    <Composition id="SE-Brouillon" component={FilmStudioElzakBrouillon} durationInFrames={Math.round(FILM_SE.duree * FILM_SE.fps)} fps={FILM_SE.fps} width={FILM_SE.w} height={FILM_SE.h} />
    <Composition id="SE-Brouillon2" component={FilmStudioElzakBrouillon2} durationInFrames={Math.round(FILM_SE.duree * FILM_SE.fps)} fps={FILM_SE.fps} width={FILM_SE.w} height={FILM_SE.h} />
    <Composition id="SE-Film2" component={FilmStudioElzak2} durationInFrames={Math.round(FILM_SE.duree * FILM_SE.fps)} fps={FILM_SE.fps} width={FILM_SE.w} height={FILM_SE.h} />
    <Composition id="CE-Film" component={FilmConnectElzak} durationInFrames={666} fps={FILM_CE.fps} width={FILM_CE.w} height={FILM_CE.h} />
    <Composition id="CE-Brouillon" component={FilmConnectElzakBrouillon} durationInFrames={666} fps={FILM_CE.fps} width={FILM_CE.w} height={FILM_CE.h} />
    <Composition id="CE-Film2" component={FilmConnectElzak2} durationInFrames={666} fps={FILM_CE2.fps} width={FILM_CE2.w} height={FILM_CE2.h} />
    <Composition id="CE-Brouillon2" component={FilmConnectElzakBrouillon2} durationInFrames={666} fps={FILM_CE2.fps} width={FILM_CE2.w} height={FILM_CE2.h} />
    <Composition id="CE-Film3" component={FilmConnectElzak3} durationInFrames={666} fps={FILM_CE3.fps} width={FILM_CE3.w} height={FILM_CE3.h} />
    <Composition id="CE-Brouillon3" component={FilmConnectElzakBrouillon3} durationInFrames={666} fps={FILM_CE3.fps} width={FILM_CE3.w} height={FILM_CE3.h} />
    <Composition id="OE-Film" component={FilmOrdiElzak} durationInFrames={FILM_OE.duree} fps={FILM_OE.fps} width={FILM_OE.w} height={FILM_OE.h} />
    <Composition id="OE-Brouillon" component={FilmOrdiElzakBrouillon} durationInFrames={FILM_OE.duree} fps={FILM_OE.fps} width={FILM_OE.w} height={FILM_OE.h} />
    <Composition id="ME-Film" component={FilmMessagesElzak} durationInFrames={FILM_ME.duree} fps={FILM_ME.fps} width={FILM_ME.w} height={FILM_ME.h} />
    <Composition id="ME-Brouillon" component={FilmMessagesElzakBrouillon} durationInFrames={FILM_ME.duree} fps={FILM_ME.fps} width={FILM_ME.w} height={FILM_ME.h} />
    <Composition id="ME2-Film" component={FilmMessagesElzak2} durationInFrames={FILM_ME.duree} fps={FILM_ME.fps} width={FILM_ME.w} height={FILM_ME.h} />
    <Composition id="ME2-Brouillon" component={FilmMessagesElzak2Brouillon} durationInFrames={FILM_ME.duree} fps={FILM_ME.fps} width={FILM_ME.w} height={FILM_ME.h} />
    <Composition id="ME3-Film" component={FilmMessagesElzak3} durationInFrames={FILM_ME.duree} fps={FILM_ME.fps} width={FILM_ME.w} height={FILM_ME.h} />
    <Composition id="ME3-Brouillon" component={FilmMessagesElzak3Brouillon} durationInFrames={FILM_ME.duree} fps={FILM_ME.fps} width={FILM_ME.w} height={FILM_ME.h} />
    <Composition id="CS-Film" component={FilmCompilSites} durationInFrames={FILM_CS.duree} fps={FILM_CS.fps} width={FILM_CS.w} height={FILM_CS.h} />
    <Composition id="CS-Film2" component={FilmCompilSites2} durationInFrames={FILM_CS2.duree} fps={FILM_CS2.fps} width={FILM_CS2.w} height={FILM_CS2.h} />
    <Composition id="AG-Film" component={FilmAgenceElzak} durationInFrames={FILM_AG.duree} fps={FILM_AG.fps} width={FILM_AG.w} height={FILM_AG.h} />
    <Composition id="AG-Film2" component={FilmAgenceElzak2} durationInFrames={FILM_AG2.duree} fps={FILM_AG2.fps} width={FILM_AG2.w} height={FILM_AG2.h} />
    <Composition id="AG-Film3" component={FilmAgenceElzak3} durationInFrames={FILM_AG3.duree} fps={FILM_AG3.fps} width={FILM_AG3.w} height={FILM_AG3.h} />
    <Composition id="UE-Film" component={FilmUberElzak} durationInFrames={FILM_UE.duree} fps={FILM_UE.fps} width={FILM_UE.w} height={FILM_UE.h} />
    <Composition id="UE-Muet" component={FilmUberElzakMuet} durationInFrames={FILM_UE.duree} fps={FILM_UE.fps} width={FILM_UE.w} height={FILM_UE.h} />
    <Composition id="UE-Film2" component={FilmUberElzak2} durationInFrames={FILM_UE2.duree} fps={FILM_UE2.fps} width={FILM_UE2.w} height={FILM_UE2.h} />
    <Composition id="UE-Muet2" component={FilmUberElzak2Muet} durationInFrames={FILM_UE2.duree} fps={FILM_UE2.fps} width={FILM_UE2.w} height={FILM_UE2.h} />
    <Composition id="UE-Film3" component={FilmUberElzak3} durationInFrames={FILM_UE3.duree} fps={FILM_UE3.fps} width={FILM_UE3.w} height={FILM_UE3.h} />
    <Composition id="UE-Muet3" component={FilmUberElzak3Muet} durationInFrames={FILM_UE3.duree} fps={FILM_UE3.fps} width={FILM_UE3.w} height={FILM_UE3.h} />
    <Composition id="UE-Film4" component={FilmUberElzak4} durationInFrames={FILM_UE4.duree} fps={FILM_UE4.fps} width={FILM_UE4.w} height={FILM_UE4.h} />
    <Composition id="UE-Muet4" component={FilmUberElzak4Muet} durationInFrames={FILM_UE4.duree} fps={FILM_UE4.fps} width={FILM_UE4.w} height={FILM_UE4.h} />
    <Composition id="UE-Film5" component={FilmUberElzak5} durationInFrames={FILM_UE5.duree} fps={FILM_UE5.fps} width={FILM_UE5.w} height={FILM_UE5.h} />
    <Composition id="SM-Demo-Verre" component={DemoVerre} durationInFrames={DEMO_VERRE.images} fps={30} width={1920} height={1080} />
    <Composition id="SM-Demo-Verre-V3" component={DemoVerre3} durationInFrames={DEMO_VERRE3.images} fps={30} width={1920} height={1080} />
    <Composition id="SM-Film-H" component={FilmSurMesure} durationInFrames={FILM_SM.duree} fps={FILM_SM.fps} width={1920} height={1080} />
    <Composition id="SM-Film-V" component={FilmSurMesure} durationInFrames={FILM_SM.duree} fps={FILM_SM.fps} width={1080} height={1920} />
    <Composition id="SM-Final-H" component={FilmSurMesureFinal} durationInFrames={FILM_SM.duree} fps={FILM_SM.fps} width={1920} height={1080} />
    <Composition id="SM-Final2-H" component={FilmSurMesureT2} durationInFrames={FILM_SM.duree} fps={FILM_SM.fps} width={1920} height={1080} />
    <Composition id="SM-Final2-V" component={FilmSurMesureT2} durationInFrames={FILM_SM.duree} fps={FILM_SM.fps} width={1080} height={1920} />
    <Composition id="SM-Final-V" component={FilmSurMesureFinal} durationInFrames={FILM_SM.duree} fps={FILM_SM.fps} width={1080} height={1920} />
    <Composition id="UE-TestVille" component={TestVille} durationInFrames={225} fps={30} width={1920} height={1080} />
    <Composition id="AG-Film4" component={FilmAgenceElzak4} durationInFrames={FILM_AG4.duree} fps={FILM_AG4.fps} width={FILM_AG4.w} height={FILM_AG4.h} />
    <Composition id="WE-Film" component={FilmWidgetsElzak} durationInFrames={FILM_WE.duree} fps={FILM_WE.fps} width={FILM_WE.w} height={FILM_WE.h} />
    <Composition id="WE-Brouillon" component={FilmWidgetsElzakBrouillon} durationInFrames={FILM_WE.duree} fps={FILM_WE.fps} width={FILM_WE.w} height={FILM_WE.h} />
      <Composition id="SU-Film" component={FilmSuisElzak} durationInFrames={FILM_SU.duree} fps={FILM_SU.fps} width={FILM_SU.w} height={FILM_SU.h} />
      <Composition id="SU-Brouillon" component={FilmSuisElzakBrouillon} durationInFrames={FILM_SU.duree} fps={FILM_SU.fps} width={FILM_SU.w} height={FILM_SU.h} />
      <Composition id="RF-Film" component={FilmRideflow} durationInFrames={FILM_RF.duree} fps={FILM_RF.fps} width={FILM_RF.w} height={FILM_RF.h} />
      <Composition id="RF-Brouillon" component={FilmRideflowBrouillon} durationInFrames={FILM_RF.duree} fps={FILM_RF.fps} width={FILM_RF.w} height={FILM_RF.h} />
      <Composition id="SU-Film2" component={FilmSuisElzak2} durationInFrames={FILM_SU2.duree} fps={FILM_SU2.fps} width={FILM_SU2.w} height={FILM_SU2.h} />
      <Composition id="SU-Brouillon2" component={FilmSuisElzak2Brouillon} durationInFrames={FILM_SU2.duree} fps={FILM_SU2.fps} width={FILM_SU2.w} height={FILM_SU2.h} />
    <Composition id="PG-Film" component={FilmPubGestes} durationInFrames={Math.round(FILM_PG.duree * FILM_PG.fps)} fps={FILM_PG.fps} width={FILM_PG.w} height={FILM_PG.h} />
    <Composition id="PG-Muet" component={FilmPubGestesMuet} durationInFrames={Math.round(FILM_PG.duree * FILM_PG.fps)} fps={FILM_PG.fps} width={FILM_PG.w} height={FILM_PG.h} />
    <Composition id="TM-Mots" component={TestMots} durationInFrames={Math.round(TEST_MOTS.duree * TEST_MOTS.fps)} fps={TEST_MOTS.fps} width={TEST_MOTS.w} height={TEST_MOTS.h} />
  </>
);
