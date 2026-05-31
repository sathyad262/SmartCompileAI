const fs = require('fs');
let content = fs.readFileSync('src/pages/Dashboard.jsx', 'utf8');

const targetStr = '<div className="flex flex-col justify-center space-y-8 pl-0 xl:pl-12">';
const endTargetStr = '</div>\n          </div>\n          \n        </div>\n      </div>';

const startIndex = content.indexOf(targetStr);
const gridTargetStr = 'grid grid-cols-1 xl:grid-cols-[45%_55%] gap-8"';

if (startIndex !== -1) {
    // 1. Replace the layout grid wrapper
    content = content.replace(gridTargetStr, 'flex flex-col gap-16"');
    
    // 2. We need to find where the old legend ended. It ends right before `</div>\n        </div>\n      </div>\n\n      {heatmapCode && (`
    const endIndexStr = '{heatmapCode && (';
    let endIndex = content.indexOf(endIndexStr, startIndex);
    // Rewind back to the closing tags of the section
    endIndex = content.lastIndexOf('</div>', endIndex) - 25; // roughly
    
    // Wait, the easier way is regex.
    // The second column block starts at `<div className="flex flex-col justify-center space-y-8 pl-0 xl:pl-12">`
    // and ends after the `<div className="flex items-center text-5xl xl:text-6xl border-t-4 border-white/10 pt-8 mt-8 gap-4">...</div></div>`
    
}
