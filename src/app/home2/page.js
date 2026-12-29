import React from "react";
import "./home2.css";
import Home2Header from "../../components/Home2/Home2Header";
import Home2Hero from "../../components/Home2/Home2Hero";
import ChooseUs from "../../components/Home2/ChooseUs";
import StudentJourney from "../../components/Home2/StudentJourney";
import ExcellenceSection from "../../components/Home2/ExcellenceSection";
import GlobalStandards from "../../components/Home2/GlobalStandards";
import CampusGallery from "../../components/Home2/CampusGallery";
import FacilitiesRadial from "../../components/Home2/FacilitiesRadial";
import Milestones from "../../components/Home2/Milestones";
import ParentStories from "../../components/Home2/ParentStories";
import NewsEvents from "../../components/Home2/NewsEvents";
import PreFooterCTA from "../../components/Home2/PreFooterCTA";
import Home2Footer from "../../components/Home2/Home2Footer";
import MobileBottomNav from "../../components/Home2/MobileBottomNav";

export default function Home2({ selectedBranchId }) {
  return (
    <div className="home2-theme">
      <Home2Header />
      <main>
        <Home2Hero />
        <ChooseUs selectedBranchId={selectedBranchId} />
        <StudentJourney />
        <ExcellenceSection />
        <GlobalStandards selectedBranchId={selectedBranchId} />
        
        {/* Bento Grid Wrapper for the deep UI section */}
        <div className="bentoSection">
          <div className="bentoContainer">
            {/* Row 1 */}
            <div className="bentoRowFull">
              <CampusGallery />
            </div>

            {/* Row 2: Full Width Facilities */}
            <div className="bentoRowFull">
              <FacilitiesRadial />
            </div>

            {/* Row 3: Full Width Milestones */}
            <div className="bentoRowFull">
              <Milestones />
            </div>

            {/* Row 4: Parent Stories & News */}
            <div className="bentoRowSplit">
              <div className="bentoCardWrapper"><ParentStories /></div>
              <div className="bentoCardWrapper"><NewsEvents /></div>
            </div>
          </div>
        </div>
        <PreFooterCTA />
      </main>
      <Home2Footer />
      <MobileBottomNav />
    </div>
  );
}
