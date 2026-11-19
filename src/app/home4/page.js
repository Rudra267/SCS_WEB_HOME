import React from "react";
import "./home4.css";
import Home4Header from "../../components/Home4/Home4Header";
import Home4Hero from "../../components/Home4/Home4Hero";
import Home4Stats from "../../components/Home4/Home4Stats";
import ChooseUs from "../../components/Home2/ChooseUs";
import StudentJourney from "../../components/Home2/StudentJourney";
import ExcellenceSection from "../../components/Home2/ExcellenceSection";
import CampusGallery from "../../components/Home2/CampusGallery";
import FacilitiesRadial from "../../components/Home2/FacilitiesRadial";
import Milestones from "../../components/Home2/Milestones";
import ParentStories from "../../components/Home2/ParentStories";
import NewsEvents from "../../components/Home2/NewsEvents";
import PreFooterCTA from "../../components/Home2/PreFooterCTA";
import Home2Footer from "../../components/Home2/Home2Footer";

export default function Home4() {
  return (
    <div className="home4-theme">
      <Home4Header />
      <main>
        <Home4Hero />
        <Home4Stats />
        <ChooseUs />
        <StudentJourney />
        <ExcellenceSection />
        
        {/* Bento Grid Wrapper for the deep UI section */}
        <div className="bentoSection">
          <div className="bentoContainer">
            {/* Row 1 */}
            <div className="bentoRowFull">
              <CampusGallery />
            </div>

            {/* Row 2 */}
            <div className="bentoRowSplit">
              <div className="bentoCardWrapper"><FacilitiesRadial /></div>
              <div className="bentoCardWrapper"><Milestones /></div>
            </div>

            {/* Row 3 */}
            <div className="bentoRowSplit">
              <div className="bentoCardWrapper"><ParentStories /></div>
              <div className="bentoCardWrapper"><NewsEvents /></div>
            </div>
          </div>
        </div>
        <PreFooterCTA />
      </main>
      <Home2Footer />
    </div>
  );
}
