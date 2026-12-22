import { Tab, TabPanel, Tabs, TabsBody, TabsHeader, Typography } from "@material-tailwind/react";
import ReportInterface from "../../interfaces/report.interface";
import StudentInterface from "../../interfaces/student.interface";
import ReportForm from "../forms/ReportForm";
import { TrimesterEnum } from "../../interfaces/test.interface";
import { useState } from "react";
import { useAuthStore } from "../../hooks/useAuthStore";

interface ReportModalProps {
  reports : ReportInterface[];
  student : StudentInterface;
}

export default function DiagramModal(props : ReportModalProps) {

    const {user} = useAuthStore();
    const {reports, student} = props;
    const [selectedTrimester, setSelectedTrimester] = useState(user?.current_trimester ?? TrimesterEnum.TR1);
    const trimesters = Object.values(TrimesterEnum).map((trimester) => ({
      label: trimester,
      value: trimester,
    }));

    return (
        <div className="mx-2">
          <Typography variant="h5" className="text-center">Appréciations de {student.firstName} {student.lastName.toUpperCase()}</Typography>
          <Tabs value={selectedTrimester} onChange={(value: TrimesterEnum) => setSelectedTrimester(value as TrimesterEnum)}>
            <TabsHeader>
              {trimesters.map(({ label, value }) => (
                <Tab key={value} value={value}>
                  {label}
                </Tab>
              ))}
            </TabsHeader>
            <TabsBody>
              {trimesters.map(({ value }) => (
                <TabPanel key={value} value={value}>
                  <ReportForm
                    trimester={value}
                    report={reports.find((report) => report.trimester === value)}
                  />
                </TabPanel>
              ))}
            </TabsBody>
          </Tabs>
        </div>
    )
}